"use client";

import { useEffect, useId, useRef, useState } from "react";
import { X } from "lucide-react";
import styles from "./tour-preview.module.css";

const prizes = [5, 10, 15, 25];
const spinDuration = 2200;

export function MessageWheelGraphic({ rotation = 0 }: { rotation?: number }) {
  return (
    <div className={styles.wheelStage} aria-hidden="true">
      <div className={styles.wheelPointer} />
      <div className={styles.wheelDisc} style={{ transform: `rotate(${rotation}deg)` }}>
        {prizes.map((prize) => <span key={prize}>+{prize}</span>)}
        <div className={styles.wheelHub}>✦</div>
      </div>
    </div>
  );
}

export function MessageWheel({
  open,
  onClose,
  onAward
}: {
  open: boolean;
  onClose: () => void;
  onAward: (amount: number) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const title = useId();
  const description = useId();
  const [rotation, setRotation] = useState(0);
  const [reward, setReward] = useState<number>();

  useEffect(() => {
    const element = dialog.current;
    if (open && !element?.open) element?.showModal();
    if (!open && element?.open) element.close();
  }, [open]);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  function spin() {
    if (rotation) return;
    const index = Math.floor(Math.random() * prizes.length);
    const amount = prizes[index];
    setRotation(1440 - index * 90);

    const duration = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : spinDuration;
    timer.current = window.setTimeout(() => {
      setReward(amount);
      onAward(amount);
    }, duration);
  }

  return (
    <dialog
      ref={dialog}
      className={styles.wheelDialog}
      aria-labelledby={title}
      aria-describedby={description}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <button className={styles.closeWheel} type="button" aria-label="Close wheel" onClick={onClose}>
        <X size={20} />
      </button>
      <h2 id={title}>Spin for extra messages</h2>
      <p id={description}>One free spin. Any messages you win stay in your balance.</p>
      <MessageWheelGraphic rotation={rotation} />
      <p className={styles.wheelResult} role="status">
        {reward ? `+${reward} messages added to your balance` : rotation ? "Spinning…" : ""}
      </p>
      <button
        className={styles.spinButton}
        type="button"
        disabled={Boolean(rotation) && !reward}
        onClick={reward ? onClose : spin}
      >
        {reward ? "Back to adventure" : "Spin"}
      </button>
    </dialog>
  );
}
