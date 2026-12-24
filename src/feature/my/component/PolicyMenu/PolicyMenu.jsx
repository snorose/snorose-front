import { Link } from 'react-router-dom';

import { IconChevronRight } from '@snorose/icons';

import styles from './PolicyMenu.module.css';

export default function PolicyMenu({ items }) {
  return (
    <div className={styles.infoWrapper}>
      {items.map(({ label, link }) => (
        <Link className={styles.itemList} key={link} to={link}>
          <div className={styles.item}>
            <span>{label}</span>
            <IconChevronRight width={16} height={16} />
          </div>
        </Link>
      ))}
    </div>
  );
}
