"use client";

import { useEffect, useId, useRef } from "react";
import { Gift } from "lucide-react";
import styles from "./tour-preview.module.css";

export function MessageGrant({
  open,
  previous,
  added,
  onClose
}: {
  open: boolean;
  previous: number;
  added: number;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useId();
  const description = useId();

  useEffect(() => {
    const element = dialog.current;
    if (open && !element?.open) element?.showModal();
    if (!open && element?.open) element.close();
  }, [open]);

  return (
    <dialog
      ref={dialog}
      className={`${styles.wheelDialog} ${styles.grantDialog}`}
      aria-labelledby={title}
      aria-describedby={description}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <div className={styles.grantSeal} aria-hidden="true"><Gift size={28} strokeWidth={1.5} /></div>
      <h2 id={title}>Hail, Traveller!</h2>
      <p id={description}>You have gained <strong>{added} free messages.</strong></p>
      <dl className={styles.grantBalance}>
        <div><dt>Previous balance</dt><dd>{previous}</dd></div>
        <div><dt>Messages added</dt><dd>+{added}</dd></div>
        <div><dt>New balance</dt><dd>{previous + added}</dd></div>
      </dl>
      <p className={styles.grantDetails}>
        Unused messages stay in your balance. Come back in two hours for another {added}.
      </p>
      <button className={styles.spinButton} type="button" onClick={onClose}>Continue to adventure</button>
    </dialog>
  );
}
