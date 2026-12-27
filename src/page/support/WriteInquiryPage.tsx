import { useContext, useState } from 'react';

import {
  ConfirmModal,
  DropdownBlue,
  TextareaFieldBlue,
  TextFieldBlue,
} from '@/shared/component';
import { CONFIRM_MODAL_TEXT } from '@/shared/constant';
import { ModalContext } from '@/shared/context/ModalContext';

import { mapFileToAttachment } from '@/feature/attachment/lib';
import { UploadFile } from '@/feature/attachment/types';
import { FileContainer, FileUploadSection } from '@/feature/support/component';
import { INQUIRY_PLACEHOLDERS } from '@/feature/support/constant';
import { INQUIRY_OPTIONS } from '@/feature/support/data';
import useInquiryCreate from '@/feature/support/hook/useInquiryCreate';
import { SupportPageLayout } from '@/feature/support/ui';

import { Option } from '@/types';

export default function WriteInquiryPage() {
  const { mutate: createInquiry } = useInquiryCreate();

  const { modal, setModal } = useContext(ModalContext);

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [selectedOption, setSelectedOption] = useState<Option | undefined>();
  const [files, setFiles] = useState<UploadFile[]>([]);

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
          setModal({ id: 'confirm-inquiry-write', type: null });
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

        <FileContainer files={files} handleRemoveFile={handleRemoveFile} />
      </SupportPageLayout>

      {modal.id === 'confirm-inquiry-write' && (
        <ConfirmModal
          modalText={CONFIRM_MODAL_TEXT.INQUIRY_CREATE}
          onConfirm={() =>
            createInquiry({
              title,
              content,
              subGroup: selectedOption!.key,
              attachments: files.map(mapFileToAttachment),
            })
          }
          onCancel={() => setModal({ id: null })}
        />
      )}
    </>
  );
}
