# 푸시 광고 측정 프로토콜 백엔드 연동 준비

요구사항: https://app.notion.com/p/snorose/2-40b7ef0aa3bf80a6881fd1b18a9098b4

## 이벤트 흐름

- `push_impression`: 웹 페이지가 아닌 서비스워커가 브라우저 push 이벤트를 받은 순간 백엔드로 POST한다. OS 표시 성공 여부와는 무관하다.
- `push_click`: 사용자가 OS 알림을 선택한 `notificationclick` 핸들러에서 별도로 백엔드에 POST한다. 랜딩은 집계 호출과 병렬로 시작하여 요청 실패가 화면 이동을 막지 않도록 한다.
- 두 호출은 별도 함수(`sendPushImpression`, `sendPushClick`)로 분리했으며 요청 body는 현재 `{}`다.
- `src/feature/alert/lib/pushAnalytics.js`는 웹 컨텍스트용 동등한 빈 body 호출 경계다. 실제 푸시 수신·알림 클릭은 서비스워커가 담당한다.

## API 미확정 상태

코드는 명세 미확정 상태를 표시하기 위해 임시 경로 `/v1/analytics/push`를 사용한다. 이 URL과 인증 방식은 백엔드와 합의된 계약이 아니며, 명세가 나오면 URL, 메서드, 인증, 이벤트 구분, 응답/재시도 정책을 교체해야 한다. 현재 API는 두 이벤트에 같은 `{}` body를 보내므로 백엔드가 이벤트 종류를 식별할 수 없다. 경로별 API 두 개 또는 명세에 따른 식별 필드가 필요하다.

GA4 Measurement Protocol의 API secret은 브라우저/서비스워커에 두지 않는다. 백엔드가 유효성 검사와 사용자 연결을 수행한 뒤 Measurement Protocol로 GA4에 보낸다. API 명세에서 최소한 이벤트 종류, 광고 campaign/ad/notification ID, 수신 또는 클릭 발생 시각, 중복 식별 키, 로그인 사용자/GA client 식별 연결, 재시도 및 중복 제거 방법을 확정해야 한다.

## 수신 시점과 표시 요청 시점

현재 전송 위치는 원본 서비스워커 `push` 이벤트다. 서비스워커 도달을 요구된 수신 확인으로 정의했으므로 가장 직접적으로 일치한다. 제목이 없거나 알림 표시가 거절되어도 수신 이벤트를 기록할 수 있고, 포그라운드/백그라운드 표시 분기에 의존하지 않는다.

`showNotification()` 직전/직후는 다른 지표다. 이는 앱 코드가 OS에 표시를 요청했거나 요청 promise가 성공한 시점으로, 수신 수보다 낮을 수 있다. promise가 성공해도 사용자가 실제로 화면에서 알림을 봤다는 보장은 없다. 측정 가능한 의미를 분리한다면 다음 명칭이 알맞다.

- 서비스워커 `push` 수신: `service_worker_received` 또는 문서의 서비스워커 수신 확인 수. 현재 요청에 맞는 주 지표.
- `showNotification` 호출/성공: `display_requested` / `display_api_succeeded` 같은 보조 진단 지표. OS 표시 수로 단정하지 않는다.

현재는 서비스워커 수신 하나만 전송해 중복 카운팅을 피한다. Firebase notification payload는 SDK가 자동 표시할 수 있고, data-only payload는 `onBackgroundMessage`에서 직접 표시할 수 있으므로 그 콜백에서도 수신 이벤트를 또 보내면 중복될 수 있다.

## 전송 및 운영 한계

- Service Worker `event.waitUntil()`은 이벤트 처리가 끝나기 전에 비동기 요청을 기다리게 하지만, 브라우저 프로세스 종료·네트워크 단절·백엔드 오류까지 복구 보장하지 않는다. 정확한 수집이 필요하면 서비스워커 IndexedDB outbox와 재시도, 서버 중복 제거 또는 FCM 발송 로그와 서버 집계를 검토한다.
- `fetch`의 HTTP 오류 상태도 Promise resolve로 취급되므로 실제 API 계약 구현 시 `response.ok` 확인, 재시도 정책 및 타임아웃을 추가한다.
- API 요청 실패는 OS 표시 및 클릭 랜딩을 막지 않아야 한다.
- 서비스워커 push 수신 이벤트는 광고 payload만 식별하는 서버 데이터가 필요하다. 현재 빈 payload는 광고/일반 푸시를 구별하지 못한다. 백엔드 API 명세와 FCM payload 식별 속성 모두 확정이 필요하다.
- 웹이 닫혀도 서비스워커는 수신·클릭 시점에 fetch를 시도하므로 다음 방문을 기다리는 dataLayer 방식보다 즉시 전달에 적합하다. 그래도 네트워크 상태와 브라우저 실행 수명으로 절대 전달을 보장하지 않는다.
- GA4 Measurement Protocol 이벤트는 가능한 한 원래 발생 시각으로 전송해야 한다. GA client ID/user ID를 올바르게 연결하지 못하면 사용자 수 지표가 부정확해질 수 있다.

## 별도 티켓 후보: 푸시 알림 클릭 처리 개선

현재 `public/firebase-messaging-sw.js`는 초기 상태로 원복되어 있다. 아래 항목은 이번 구현에 포함하지 않았으며 별도 티켓에서 처리한다.

### 현재 동작과 문제

- `notificationclick`에서 `event.notification.close()` 후 `clients.matchAll()`을 호출하지만 반환된 창 목록을 사용하지 않는다. 따라서 열려 있는 스노로즈 창이 있어도 항상 새 `/alert` 창을 연다.
- 랜딩 URL 변수는 주석 처리되어 있고 알림 데이터의 링크를 읽지 않는다. 내부 이벤트 상세 또는 외부 URL로 이동해야 하는 푸시도 `/alert`로 이동한다.
- Firebase 자동 표시 알림은 원본 메시지를 `notification.data.FCM_MSG` 아래에 보관한다. 현재 알림 데이터의 `link`만 확인하는 방식으로는 FCM의 `data`, `fcmOptions.link`, `notification.click_action`을 처리하지 못할 수 있다.
- 커스텀 `notificationclick` 리스너는 Firebase SDK 초기화 전에 등록되어 있다. 커스텀 핸들러가 랜딩을 시작한 다음 SDK 리스너도 같은 클릭을 처리할 수 있어 새 창 열기/포커스가 중복될 위험이 있다. Firebase 자동 표시와 서비스워커 직접 표시 알림을 각각 검증해야 한다.
- 서비스워커가 직접 표시하는 data-only 알림은 `notification.data`에 `{ link }`만 넣는다. 추후 클릭 이벤트에 필요한 campaign/ad/notification 식별값이 알림 클릭까지 보존되지 않는다.
- `event.action`을 분기하지 않아 향후 액션 버튼을 추가하면 기본 알림 클릭과 같은 방식으로 처리될 수 있다.

### 후속 구현 기준

1. Firebase 자동 표시 알림의 `FCM_MSG.data`와 서비스워커 직접 표시 알림의 data를 모두 읽고, 랜딩 링크의 우선순위와 허용 프로토콜을 정의한다.
2. 같은 origin의 앱 창이 있으면 한 창을 골라 목적지로 이동한 뒤 포커스하고, 없을 때만 새 창을 연다. 외부 URL은 열린 앱 창을 외부 origin으로 이동시키지 않는다.
3. 클릭 처리는 커스텀 핸들러와 Firebase 기본 핸들러 중 한 경로만 랜딩을 담당하도록 정한다. SDK 경로를 막는다면 커스텀 핸들러가 Firebase 자동 표시 payload와 SPA 목적지 처리를 모두 책임지는지 확인한다.
4. 알림 자체 클릭과 액션 버튼 클릭을 구분한다.
5. 클릭 이벤트는 notificationclick당 한 번만 전송하고, 전송 실패가 랜딩을 막지 않게 한다. API 계약이 확정되면 이벤트 구분 필드와 필요한 payload만 전달한다.
6. 자동 표시/직접 표시, 앱 창 있음/없음, 내부/외부 링크, 반복 클릭, 잘못된 링크, 액션 버튼을 브라우저 실기기에서 검증한다.

**완료 조건:** 클릭 1회에 랜딩이 한 번만 실행되고, 같은 origin 앱 창은 재사용되며, 전달된 링크로 이동하고, 클릭 요청도 한 번만 발생한다. 기존의 `/alert` 고정 이동이 제품 요구인지도 이 티켓에서 확정한다.

## 검증

브라우저 실제 푸시를 사용해 다음을 확인한다.

1. 서버 수신 로그에서 한 번의 FCM 수신에 수신 API가 한 번 호출되는지 확인한다. 페이지 포그라운드·백그라운드 및 자동 표시 notification payload를 포함한다.
2. 일반 푸시와 광고 푸시가 구별되는 payload 계약이 추가되면 광고만 수집되는지 확인한다.
3. 알림 직접 선택 1회마다 클릭 API가 한 번 호출되고, 반복 선택은 각각 호출되는지 확인한다. 웹/알림함 직접 진입은 푸시 클릭이 아니어야 한다.
4. 수신 API 실패가 알림 표시를 막지 않고, 클릭 API 실패가 랜딩을 막지 않는지 확인한다.
5. API 계약 적용 후 서버에서 Measurement Protocol 전송 결과와 GA4 DebugView를 확인한다.
