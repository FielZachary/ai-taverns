"use client";

import { useId, useLayoutEffect, useRef, useState, type RefObject } from "react";
import styles from "./ScreenTour.module.css";

export type ScreenTourStep = {
  title: string;
  text: string;
  examples?: readonly string[];
  sprite: string;
  target: string;
  placement: "above" | "below" | "right";
  group?: string;
  highlightHeight?: number;
};

type ScreenTourProps = {
  speaker: string;
  step: ScreenTourStep;
  stepIndex: number;
  stepCount: number;
  targetRoot: RefObject<HTMLElement | null>;
  onNavigate: (index: number) => void;
  onClose: () => void;
};

function keepTargetInView(target: Element) {
  const drawer = target.closest("[data-tour-scroll]");
  if (!drawer) return;

  const bounds = drawer.getBoundingClientRect();
  const rect = target.getBoundingClientRect();
  const bottom = Math.min(bounds.bottom, window.innerHeight);

  if (rect.top < bounds.top || rect.bottom > bottom) {
    target.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "instant" });
  }
}

export function ScreenTour({
  speaker,
  step,
  stepIndex,
  stepCount,
  targetRoot,
  onNavigate,
  onClose
}: ScreenTourProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const spotlightRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const titleId = useId();
  const descriptionId = useId();
  const [hasTarget, setHasTarget] = useState(false);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  useLayoutEffect(() => {
    titleRef.current?.focus({ preventScroll: true });
  }, [stepIndex]);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    const panel = panelRef.current;
    const content = contentRef.current;
    const spotlight = spotlightRef.current;
    if (!dialog || !panel || !content || !spotlight) return;

    const selector = `[data-tour-target="${CSS.escape(step.target)}"]`;
    let target: Element | null = null;
    const gutter = 16;
    const gap = 16;
    let frame = 0;

    function position() {
      if (!dialog || !panel || !content || !spotlight) return;

      const currentTarget = targetRoot.current?.querySelector(selector) ?? null;
      if (currentTarget !== target) {
        if (target) observer.unobserve(target);
        target = currentTarget;
        if (target) {
          observer.observe(target);
          keepTargetInView(target);
        }
      }

      const { clientWidth: width, clientHeight: height } = dialog;
      const rect = target?.getBoundingClientRect();
      const left = Math.max(4, (rect?.left ?? 0) - 5);
      const right = Math.min(width - 4, (rect?.right ?? 0) + 5);
      const top = Math.max(4, (rect?.top ?? 0) - 5);
      const bottom = Math.min(
        height - 4,
        (rect?.bottom ?? 0) + 5,
        top + (step.highlightHeight ?? height)
      );
      const visible = Boolean(rect?.width && rect.height && right > left && bottom > top);
      setHasTarget(visible);

      const panelWidth = panel.offsetWidth;
      const desiredHeight = content.scrollHeight;
      let x = (width - panelWidth) / 2;
      let y = Math.max(gutter, height - desiredHeight - 36);
      let maxHeight = Math.max(0, height - gutter * 2);

      if (visible) {
        Object.assign(spotlight.style, {
          left: `${left}px`,
          top: `${top}px`,
          width: `${right - left}px`,
          height: `${bottom - top}px`
        });

        const above = top - gap - gutter;
        const below = height - bottom - gap - gutter;
        if (step.placement === "right" && width - right >= panelWidth + gap + gutter) {
          x = right + gap;
          y = (top + bottom - desiredHeight) / 2;
        } else {
          const preferAbove = step.placement === "above";
          const preferred = preferAbove ? above : below;
          const other = preferAbove ? below : above;
          const placeAbove = preferred >= desiredHeight || preferred >= other
            ? preferAbove
            : !preferAbove;
          x = (left + right - panelWidth) / 2;
          maxHeight = Math.max(0, placeAbove ? above : below);
          y = placeAbove ? top - gap - Math.min(desiredHeight, maxHeight) : bottom + gap;
        }
      }

      panel.style.setProperty("--tour-panel-height", `${maxHeight}px`);
      panel.style.left = `${Math.max(gutter, Math.min(x, width - panelWidth - gutter))}px`;
      panel.style.top = `${Math.max(gutter, Math.min(y, height - Math.min(desiredHeight, maxHeight) - gutter))}px`;
    }

    function schedulePosition() {
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(position);
    }

    const observer = new ResizeObserver(schedulePosition);
    observer.observe(dialog);
    observer.observe(content);
    schedulePosition();
    window.addEventListener("scroll", schedulePosition, true);
    window.addEventListener("transitionend", schedulePosition, true);
    return () => {
      observer.disconnect();
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedulePosition, true);
      window.removeEventListener("transitionend", schedulePosition, true);
    };
  }, [step, targetRoot]);

  return (
    <dialog
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      ref={dialogRef}
      className={styles.tour}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <div
        ref={spotlightRef}
        className={hasTarget ? styles.spotlight : styles.shade}
        aria-hidden="true"
      />
      <div ref={panelRef} className={styles.panel}>
        {/* The transparent sprite is decorative and swaps independently of the copy. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img key={step.sprite} src={step.sprite} alt="" className={styles.sprite} />
        <div className={styles.scrollPanel}>
          <div className={styles.content} ref={contentRef}>
            <header className={styles.header}>
              <div>
                <p className={styles.speaker}>{speaker}</p>
                <h2 id={titleId} ref={titleRef} tabIndex={-1}>
                  {step.title} <span>{stepIndex + 1} of {stepCount}</span>
                </h2>
              </div>
              <button type="button" className={styles.skip} onClick={onClose}>Skip tour</button>
            </header>
            <p id={descriptionId} className={styles.dialogue}>{step.text}</p>
            {step.examples?.length ? (
              <ul className={styles.examples}>
                {step.examples.map((example) => <li key={example}><code>{example}</code></li>)}
              </ul>
            ) : null}
            <footer className={styles.actions}>
              <button type="button" disabled={stepIndex === 0} onClick={() => onNavigate(stepIndex - 1)}>
                Back
              </button>
              {stepIndex + 1 === stepCount ? (
                <button type="button" className={styles.next} onClick={onClose}>Done</button>
              ) : (
                <button type="button" className={styles.next} onClick={() => onNavigate(stepIndex + 1)}>
                  Next
                </button>
              )}
            </footer>
          </div>
        </div>
      </div>
    </dialog>
  );
}
