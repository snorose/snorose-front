import { createContext, useState } from 'react';

import type { Dispatch, ReactNode, SetStateAction } from 'react';

type ModalState = {
  id: string | null;
  type?: string | null;
  modalProps?: Record<string, unknown> | null;
};

type ModalContextValue = {
  modal: ModalState;
  setModal: Dispatch<SetStateAction<ModalState>>;
};

export const ModalContext = createContext<ModalContextValue | undefined>(
  undefined
);

export function ModalProvider({ children }: { children: ReactNode }) {
  const [modal, setModal] = useState<ModalState>({
    id: null,
    type: null,
    modalProps: null,
  });

  return (
    <ModalContext.Provider value={{ modal, setModal }}>
      {children}
    </ModalContext.Provider>
  );
}
