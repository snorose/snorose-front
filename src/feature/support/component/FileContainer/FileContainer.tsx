import { IconX } from '@snorose/icons';

import { Attachment, UploadFile } from '@/feature/attachment/types';

import styles from './FileContainer.module.css';

export default function FileContainer({
  attachments = [],
  handleRemoveAttachment,
  files,
  handleRemoveFile,
}: {
  attachments?: Attachment[];
  handleRemoveAttachment?: (id: number) => void;
  files: UploadFile[];
  handleRemoveFile: (id: string) => void;
}) {
  return (
    <div className={styles.container}>
      {attachments.length > 0 && (
        <div className={styles.fileList}>
          {attachments.map(({ id, fileName }) => (
            <Item
              key={id}
              name={fileName}
              onClick={() => handleRemoveAttachment(id)}
            />
          ))}
        </div>
      )}
      {files.length > 0 && (
        <div className={styles.fileList}>
          {files.map(({ id, file }) => (
            <Item
              key={id}
              name={file.name}
              onClick={() => handleRemoveFile(id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function Item({ name, onClick }: { name: string; onClick: () => void }) {
  return (
    <div className={styles.fileItem}>
      <div>{name}</div>
      <span
        role='button'
        tabIndex={0}
        onClick={onClick}
        onKeyDown={(e) => e.key === 'Enter' && onClick()}
      >
        <IconX width={12} height={12} />
      </span>
    </div>
  );
}
