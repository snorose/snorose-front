import { createContext, useContext, useId } from 'react';

import styles from './TextFieldBlue.module.css';

interface FieldContextType {
  id: string;
  required: boolean;
}

const FieldContext = createContext<FieldContextType | undefined>(undefined);

const useFieldContext = () => {
  const context = useContext(FieldContext);
  if (!context) {
    throw new Error(
      'TextFieldBlue sub-components must be used within a TextFieldBlue'
    );
  }
  return context;
};

function TextFieldBlue({
  required = false,
  children,
}: {
  required?: boolean;
  children: React.ReactNode;
}) {
  const id = useId();

  return (
    <FieldContext.Provider value={{ id, required }}>
      <div className={styles.field}>{children}</div>
    </FieldContext.Provider>
  );
}

function Label({ children }: { children: React.ReactNode }) {
  const { id, required } = useFieldContext();

  return (
    <label className={styles.label} htmlFor={id}>
      {children}
      {required && <span className={styles.required}></span>}
    </label>
  );
}

function Input({
  placeholder,
  value,
  onChange,
}: {
  placeholder: string;
  value: string;
  onChange: (next: string) => void;
}) {
  const { id, required } = useFieldContext();

  return (
    <input
      className={styles.input}
      id={id}
      type='text'
      placeholder={placeholder}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      aria-required={required}
    />
  );
}

TextFieldBlue.Label = Label;
TextFieldBlue.Input = Input;

export default TextFieldBlue;
