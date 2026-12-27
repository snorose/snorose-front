import styles from './CategoryFieldset.module.css';

/**
 * @param {{
 *   title: string,
 *   hasCheckbox?: boolean,
 *   checked?: boolean,
 *   setFn?: (checked: boolean) => void,
 *   children: import('react').ReactNode
 * }} props
 */
export default function CategoryFieldset({
  title,
  hasCheckbox,
  checked,
  setFn,
  children,
}) {
  const updateCheck = (event) => {
    setFn(event.target.checked);
  };

  return (
    <div className={styles.field}>
      <div className={styles.header}>
        <span className={styles.title}>{title}</span>
        {hasCheckbox && (
          <label className={styles.check}>
            <input
              className={styles.input}
              checked={checked}
              onChange={updateCheck}
            />
          </label>
        )}
      </div>

      <div className={styles.cagetories}>{children}</div>
    </div>
  );
}
