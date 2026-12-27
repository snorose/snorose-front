import { useContext, useState } from 'react';
import { useLoaderData, useParams } from 'react-router-dom';

import {
  ConfirmModal,
  DropdownBlue,
  TextareaFieldBlue,
  TextFieldBlue,
} from '@/shared/component';
import { CONFIRM_MODAL_TEXT } from '@/shared/constant';
import { ModalContext } from '@/shared/context/ModalContext';

import { mapFileToAttachment } from '@/feature/attachment/lib';
import { Attachment, UploadFile } from '@/feature/attachment/types';
import { FileContainer, FileUploadSection } from '@/feature/support/component';
import { INQUIRY_PLACEHOLDERS } from '@/feature/support/constant';
import { INQUIRY_OPTIONS } from '@/feature/support/data';
import useInquiryUpdate from '@/feature/support/hook/useInquiryUpdate';
import type { InquiryReadResponse } from '@/feature/support/types';
import { SupportPageLayout } from '@/feature/support/ui';

import { Option } from '@/types';

export default function EditInquiryPage() {
  const post = useLoaderData() as InquiryReadResponse;

  const { postId: postIdParam } = useParams();
  const inquiryId = Number(postIdParam);

  const { mutate: updateInquiry } = useInquiryUpdate();

  const { modal, setModal } = useContext(ModalContext);

  const [title, setTitle] = useState(post?.title ?? '');
  const [content, setContent] = useState(post?.content ?? '');
  const [selectedOption, setSelectedOption] = useState<Option | undefined>(
    INQUIRY_OPTIONS.find((option) => option.key === post.subGroup)
  );
  const [attachments, setAttachments] = useState<Attachment[]>(
    post?.attachments ?? []
  );
  const [files, setFiles] = useState<UploadFile[]>([]);

  const handleUpdate = async () => {
    const originalIds = post.attachments.map((at) => at.id);
    const remainingIds = new Set(attachments.map((at) => at.id));
    const deletedIds = originalIds.filter((id) => !remainingIds.has(id));

    await updateInquiry({
      inquiryId,
      title,
      content,
      subGroup: selectedOption!.key,
      oldAttachments: attachments,
      newAttachments: files.map(mapFileToAttachment),
      deleteAttachments: deletedIds,
    });
  };

  const handleRemoveAttachment = (targetId: number) =>
    setAttachments((prev) => prev.filter(({ id }) => id !== targetId));

  const handleRemoveFile = (targetId: string) =>
    setFiles((prev) => prev.filter((file) => file.id !== targetId));

  return (
    <>
      <SupportPageLayout
        dropdown={
          <DropdownBlue>
            <DropdownBlue.Trigger>
              {selectedOption?.label ?? INQUIRY_PLACEHOLDERS.dropdown}
            </DropdownBlue.Trigger>

            <DropdownBlue.Menu>
              {INQUIRY_OPTIONS.map((option) => (
                <DropdownBlue.Item
                  key={option.key}
                  id={option.key}
                  selected={selectedOption?.key === option.key}
                  onClick={() => setSelectedOption(option)}
                >
                  {option.label}
                </DropdownBlue.Item>
              ))}
            </DropdownBlue.Menu>
          </DropdownBlue>
        }
        onClick={() => {
          setModal({ id: 'confirm-inquiry-update', type: null });
        }}
        disabled={!selectedOption || !title.trim() || !content.trim()}
      >
        <TextFieldBlue required>
          <TextFieldBlue.Label>제목</TextFieldBlue.Label>
          <TextFieldBlue.Input
            placeholder={INQUIRY_PLACEHOLDERS.title}
            value={title}
            onChange={(next) => setTitle(next)}
          />
        </TextFieldBlue>

        <TextareaFieldBlue required>
          <TextareaFieldBlue.Label>문의 내용</TextareaFieldBlue.Label>
          <TextareaFieldBlue.Input
            placeholder={INQUIRY_PLACEHOLDERS.content}
            value={content}
            onChange={(next) => setContent(next)}
            minRows={5}
            maxRows={10}
          />
        </TextareaFieldBlue>

        <FileUploadSection
          currentFileCount={files.length}
          setFiles={setFiles}
        />

        <FileContainer
          attachments={attachments}
          files={files}
          handleRemoveAttachment={handleRemoveAttachment}
          handleRemoveFile={handleRemoveFile}
        />
      </SupportPageLayout>

      {modal.id === 'confirm-inquiry-update' && (
        <ConfirmModal
          modalText={CONFIRM_MODAL_TEXT.INQUIRY_UPDATE}
          onConfirm={handleUpdate}
          onCancel={() => setModal({ id: null })}
        />
      )}
    </>
  );
}
