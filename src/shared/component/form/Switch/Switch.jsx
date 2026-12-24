import styles from './Switch.module.css';

export default function Switch({
  label,
  isEnabled = false,
  onToggle,
  disabled = false,
}) {
  const checked = !disabled && isEnabled;

  return (
    <button
      type='button'
      role='switch'
      aria-label={label}
      aria-checked={checked}
      className={`${styles.switch} ${checked ? styles.on : styles.off}`}
      disabled={disabled}
      onClick={onToggle}
    >
      <span className={styles.slider} />
    </button>
  );
}
