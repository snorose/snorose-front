// 백엔드 수집 경로(Measurement Protocol 호출은 백엔드가 담당)
const PUSH_ANALYTICS_ENDPOINT = '/v1/analytics/push';

function trackEvent(eventName, payload = {}) {
  return fetch(PUSH_ANALYTICS_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ event: eventName, payload }),
  });
}

function sendPushReceived(payload = {}) {
  return trackEvent('push_received', payload);
}

function sendPushClick(payload = {}) {
  return trackEvent('push_click', payload);
}

// 수신 시점: OS 표시 성공 여부와 관계없이 서비스워커가 push를 받은 경우
self.addEventListener('push', (event) => {
  event.waitUntil(sendPushReceived().catch(() => undefined));
});

// 1. notificationclick을 Firebase보다 먼저 등록
self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  // const link = event.notification.data?.link ?? '/alert';

  event.waitUntil(
    self.clients
      .matchAll({
        type: 'window',
        includeUncontrolled: true,
      })
      .then(() => {
        return self.clients.openWindow('/alert');
      })
  );
});

// 2. Firebase 로드
importScripts(
  'https://www.gstatic.com/firebasejs/10.8.0/firebase-app-compat.js'
);
importScripts(
  'https://www.gstatic.com/firebasejs/10.8.0/firebase-messaging-compat.js'
);

const firebaseConfig = {
  apiKey: 'AIzaSyC6bVJTwYpW-ffJ2j2HSY45FwXdXRA545k',
  projectId: 'snorose-c37c1',
  messagingSenderId: '120670270079',
  appId: '1:120670270079:web:e7ba0364bd1813ca73854a',
};

const app = firebase.initializeApp(firebaseConfig);
const messaging = firebase.messaging(app);

messaging.onBackgroundMessage((payload) => {
  const { title, body, link } = payload.data ?? {};

  if (!title) {
    return;
  }

  return self.registration.showNotification(title, {
    body,
    icon: '/logos/snoroseLogo180.png',
    data: { link },
  });
});
