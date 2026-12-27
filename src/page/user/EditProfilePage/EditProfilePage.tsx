import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { IllustrationDefaultProfile } from '@snorose/icons';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import type { ChangeEvent } from 'react';

import {
  ActionButton,
  BackAppBar,
  CategoryFieldset,
  Dropdown,
} from '@/shared/component';
import {
  MAJORS,
  MUTATION_KEY,
  PRIVATE_USER_INFO_UPDATE_PERMISSION_ROLE_ID_LIST,
  QUERY_KEY,
  TOAST,
} from '@/shared/constant';
import { useAuth, useToast } from '@/shared/hook';

import { updateUserInfo } from '@/apis';

import styles from './EditProfilePage.module.css';

const NAME_PATTERN = /^[a-zA-Z가-힣 ]{2,30}$/;
const NICKNAME_PATTERN = /^[a-zA-Z가-힣ㄱ-ㅎ0-9]{2,20}$/;

type MajorSelection = Partial<(typeof MAJORS)[number]>;

type UpdateProfileRequest = {
  nickname: string;
  userName?: string;
  birthday?: string;
  userProfile?: string;
  major?: string;
};

type UpdateProfileResponse = {
  isSuccess: true;
  code: number;
  message: string;
  result: {
    encryptedUserId: string;
    loginId: string;
    userName: string;
    nickname: string;
    birthday: string;
    email: string;
    studentNumber: string;
    major: string;
    userProfile: string | null;
    userRoleId: number;
    balance: number;
    blacklistType: string | null;
    blacklistDeadline: string | null;
  };
};

type UpdateProfileErrorResponse = {
  isSuccess: false;
  code: number;
  message: string;
} & Partial<Record<keyof UpdateProfileRequest, string>>;

export default function EditProfilePage() {
  const { userInfo, status } = useAuth();

  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [nickname, setNickname] = useState('');
  const [major, setMajor] = useState<MajorSelection>({});
  const [birthDate, setBirthDate] = useState('');

  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { toast } = useToast();

  const { mutate: updateUserInfoMutate, isPending: isUpdateUserInfoPending } =
    useMutation<UpdateProfileResponse, Error, UpdateProfileRequest>({
      mutationKey: [MUTATION_KEY.updateUserInfo],
      mutationFn: updateUserInfo,
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: [QUERY_KEY.userInfo],
        });

        toast.success(TOAST.USER.editUserInfo);
        navigate('/my-page');
      },
      onError: (error) => {
        if (!isAxiosError<UpdateProfileErrorResponse>(error)) {
          toast.error(TOAST.ERROR.SERVER);
          return;
        }

        if (!error.response) {
          toast.error(TOAST.ERROR.NETWORK);
          return;
        }

        const data = error.response.data;
        const message = [
          data?.userName,
          data?.birthday,
          data?.nickname,
          data?.major,
          data?.userProfile,
          data?.message,
        ].find((value) => typeof value === 'string' && value.trim());
        toast.error(message ?? TOAST.ERROR.SERVER);
      },
    });

  const disabledPrivateUserInfoInput = useMemo(() => {
    if (userInfo === undefined) {
      return true;
    }

    return !PRIVATE_USER_INFO_UPDATE_PERMISSION_ROLE_ID_LIST.includes(
      userInfo.userRoleId
    );
  }, [userInfo]);

  const handleProfileImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.currentTarget.files?.[0];
    if (file) {
      setProfileImage(URL.createObjectURL(file));
    }
  };

  const [year, month, day] = [
    birthDate.slice(0, 4),
    birthDate.slice(4, 6),
    birthDate.slice(6, 8),
  ];
  const parsedBirthDate = new Date(
    Number(year),
    Number(month) - 1,
    Number(day)
  );
  const isBirthDateValid =
    birthDate.length === 8 &&
    parsedBirthDate.getFullYear() === Number(year) &&
    parsedBirthDate.getMonth() + 1 === Number(month) &&
    parsedBirthDate.getDate() === Number(day);
  const isNameValid = NAME_PATTERN.test(name.trim());
  const isNicknameValid = NICKNAME_PATTERN.test(nickname);
  const canSubmit =
    !isUpdateUserInfoPending &&
    isNicknameValid &&
    (disabledPrivateUserInfoInput || (isNameValid && isBirthDateValid));

  const nameError =
    !disabledPrivateUserInfoInput && name && !isNameValid
      ? '이름은 영문 또는 한글로 2자 이상 30자 이하로 작성해주세요.'
      : '';
  const birthDateError =
    !disabledPrivateUserInfoInput && birthDate && !isBirthDateValid
      ? '유효한 생년월일을 YYYYMMDD 형식으로 입력해주세요.'
      : '';
  const nicknameError =
    nickname && !isNicknameValid
      ? '닉네임은 특수문자와 띄어쓰기를 제외한 2자 이상 20자 이하로 작성해주세요.'
      : '';

  const handleSubmitButtonClick = () => {
    if (!canSubmit) {
      return;
    }

    updateUserInfoMutate({
      ...(disabledPrivateUserInfoInput
        ? {}
        : { userName: name.trim(), birthday: `${year}-${month}-${day}` }),
      nickname,
      userProfile: profileImage || undefined,
      major: major.name || undefined,
    });
  };

  useEffect(() => {
    if (status !== 'authenticated' || userInfo === undefined) {
      return;
    }

    const { userProfile, userName, birthday, nickname, major } = userInfo;

    setProfileImage(userProfile ?? null);
    setName(userName ?? '');
    setBirthDate(birthday?.replaceAll('-', '') ?? '');
    setNickname(nickname ?? '');
    setMajor({
      id: major,
      name: major,
    });
  }, [status, userInfo]);

  if (status === 'loading') {
    return <div>loading...</div>;
  }

  if (status === 'unauthenticated') {
    return null;
  }

  return (
    <main className={styles.editInfoPage}>
      <header className={styles.topContainer}>
        <div>
          <BackAppBar title='' notFixed />
        </div>
        <div className={styles.submitBtn}>
          <ActionButton
            type='button'
            disabled={!canSubmit}
            onClick={handleSubmitButtonClick}
          >
            완료
          </ActionButton>
        </div>
      </header>

      <section className={styles.profileContainer}>
        <h1 className={styles.pageTitle}>프로필 수정</h1>
        <div className={styles.updateProfileForm}>
          <div className={styles.profileImgContainer}>
            <div
              className={styles.profileImg}
              // onClick={() => document.getElementById('profileImageInput').click()}
            >
              <IllustrationDefaultProfile role='img' aria-label='프로필' />
              {/* <Icon
              className={styles.blueCamera}
              id='blue-camera'
              width={24}
              height={24}
            /> */}
            </div>
            {/* <input
            type='file'
            id='profileImageInput'
            style={{ display: 'none' }}
            accept='image/*'
            onChange={handleProfileImageChange}
          /> */}
          </div>
          <div className={styles.contentContainer}>
            <div className={styles.infoWrapper}>
              <h3 className={styles.inputTitle}>이름</h3>
              <input
                type='text'
                className={`${styles.inputText} ${nameError ? styles.errorInputText : ''}`}
                placeholder='이름을 입력하세요'
                value={name}
                disabled={disabledPrivateUserInfoInput}
                onChange={(event) => setName(event.currentTarget.value)}
              />
              {nameError && <p className={styles.errorMessage}>{nameError}</p>}
            </div>

            <div className={styles.infoWrapper}>
              <h3 className={styles.inputTitle}>생년월일</h3>
              <input
                type='text'
                className={`${styles.inputText} ${birthDateError ? styles.errorInputText : ''}`}
                placeholder='20020101'
                maxLength={8}
                value={birthDate}
                pattern='[0-9]{8}'
                title='형식: YYYYMMDD (예: 19060522)'
                disabled={disabledPrivateUserInfoInput}
                onChange={(event) =>
                  setBirthDate(
                    event.currentTarget.value.replace(/[^0-9]/g, '').slice(0, 8)
                  )
                }
              />
              {birthDateError && (
                <p className={styles.errorMessage}>{birthDateError}</p>
              )}
            </div>

            <div className={styles.infoWrapper}>
              <h3 className={styles.inputTitle}>닉네임</h3>
              <div className={styles.inputWrapper}>
                <input
                  type='text'
                  className={`${styles.inputText} ${nicknameError ? styles.errorInputText : ''}`}
                  placeholder='닉네임을 입력하세요'
                  value={nickname}
                  onChange={(event) => setNickname(event.currentTarget.value)}
                />
                {nicknameError && (
                  <p className={styles.errorMessage}>{nicknameError}</p>
                )}
              </div>
            </div>

            <div className={styles.infoWrapper}>
              <CategoryFieldset title='전공'>
                <Dropdown
                  options={MAJORS}
                  select={major}
                  setFn={setMajor}
                  placeholder='선택하세요'
                />
              </CategoryFieldset>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
