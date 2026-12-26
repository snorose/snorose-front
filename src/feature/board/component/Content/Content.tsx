import { renderTextWithLinks } from '@/shared/lib/hyperlink';

import styles from './Content.module.css';

export default function Content({ content }: { content: string }) {
  return <div className={styles.container}>{renderTextWithLinks(content)}</div>;
}
