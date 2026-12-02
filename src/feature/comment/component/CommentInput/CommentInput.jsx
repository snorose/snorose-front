import TextareaAutosize from 'react-textarea-autosize';

import { IconArrowUpRight, IconMultiCloudLogo } from '@snorose/icons';

import { TOAST } from '@/shared/constant';
import { useToast } from '@/shared/hook';

import { useCommentContext } from '@/feature/comment/context';
import { useComment } from '@/feature/comment/hook';

import reindeerCloudLogo from '@/assets/images/ic-multi-cloud-logo-reindeer.svg';

import styles from './CommentInput.module.css';
const CommentInput = () => {
  const { editComment, createComment, loading, setLoading } = useComment();
  const { toast } = useToast();

  const {
    isEdit,
    commentId,
    content,
    setContent,
    resetCommentState,
    inputRef,
    setFocusedItem,
  } = useCommentContext();

  const handleInputChange = (e) => setContent(e.target.value);

  const handleInputFocus = () => {
    setFocusedItem('post');
  };

  const handleInputBlur = () => {
    setTimeout(() => setFocusedItem(null), 0);
  };

  // 댓글 등록 or 수정
  const submitComment = () => {
    if (loading) {
      return;
    }

    if (!content.trim()) {
      toast.info(TOAST.COMMENT.emptyContent);
      return;
    }

    if (content.length > 1000) {
      toast.info(TOAST.COMMENT.tooLongContent);
      return;
    }

    const mutation = isEdit ? editComment : createComment;

    setLoading(true);
    mutation.mutate(
      {
        ...(isEdit ? { commentId } : { parentId: commentId }),
        content,
      },
      {
        onSuccess: () => {
          resetCommentState();
          inputRef.current.blur();
        },
      }
    );
  };

  // command + enter 또는 ctrl + enter 입력 시 댓글 등록
  const handleKeyPress = (e) => {
    const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0;
    if (
      (isMac && e.key === 'Enter' && e.metaKey) ||
      (!isMac && e.key === 'Enter' && e.ctrlKey)
    ) {
      e.preventDefault();
      submitComment();
    }
  };

  return (
    <div
      className={styles.container}
      onClick={(event) => event.stopPropagation()}
    >
      <div className={styles.inputBar}>
        <img
          src={reindeerCloudLogo}
          width={22}
          height={14}
          alt='크리스마스 로고'
        />
        {/*<IconMultiCloudLogo
          width={22}
          height={14}
          role='img'
          aria-label='로고'
        />*/}
        <TextareaAutosize
          ref={inputRef}
          className={styles.inputZone}
          placeholder='댓글을 입력하세요'
          value={content}
          onKeyDown={handleKeyPress}
          onChange={handleInputChange}
          onFocus={handleInputFocus}
          onBlur={handleInputBlur}
          maxRows={5}
        />
      </div>
      <IconArrowUpRight
        className={styles.enter}
        width={32}
        height={32}
        color='var(--grey-3-1)'
        onClick={submitComment}
      />
    </div>
  );
};

export default CommentInput;
