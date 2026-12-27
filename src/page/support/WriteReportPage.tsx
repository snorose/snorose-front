import { useContext, useState } from 'react';
import { useLoaderData, useSearchParams } from 'react-router-dom';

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
import {
  REPORT_PLACEHOLDERS,
  REPORT_SUB_GROUP_TAG,
} from '@/feature/support/constant';
import {
  REPORT_OPTIONS,
  REPORT_SUB_GROUP_MAP,
  ReportSubGroup,
} from '@/feature/support/data';
import useReportCreate from '@/feature/support/hook/useReportCreate';
import { SupportPageLayout } from '@/feature/support/ui';

import { Option } from '@/types';

import styles from './WriteReportPage.module.css';

export default function WriteReportPage() {
  const { subGroup } = useLoaderData() as { subGroup: ReportSubGroup };
  const [searchParams] = useSearchParams();
  const targetId = searchParams.get('targetId');

  const { mutate: createReport } = useReportCreate();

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
              <span className={styles.reportType}>
                [{REPORT_SUB_GROUP_TAG[subGroup]} 신고]
              </span>
              {selectedOption?.label ?? REPORT_PLACEHOLDERS[subGroup].dropdown}
            </DropdownBlue.Trigger>

            <DropdownBlue.Menu>
              {REPORT_OPTIONS[subGroup].map((option) => (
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
          setModal({ id: 'confirm-report-write', type: null });
        }}
        disabled={!selectedOption || !title.trim() || !content.trim()}
      >
        <TextFieldBlue required>
          <TextFieldBlue.Label>제목</TextFieldBlue.Label>
          <TextFieldBlue.Input
            placeholder={REPORT_PLACEHOLDERS[subGroup].title}
            value={title}
            onChange={(next) => setTitle(next)}
          />
        </TextFieldBlue>

        <TextareaFieldBlue required>
          <TextareaFieldBlue.Label>신고 내용</TextareaFieldBlue.Label>
          <TextareaFieldBlue.Input
            placeholder={REPORT_PLACEHOLDERS[subGroup].content}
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

      {modal.id === 'confirm-report-write' && (
        <ConfirmModal
          modalText={CONFIRM_MODAL_TEXT.REPORT_CREATE}
          onConfirm={() =>
            createReport({
              targetId: targetId!,
              title,
              content,
              subGroup: REPORT_SUB_GROUP_MAP[subGroup],
              reportCause: selectedOption!.key,
              attachments: files.map(mapFileToAttachment),
            })
          }
          onCancel={() => setModal({ id: null })}
        />
      )}
    </>
  );
}
