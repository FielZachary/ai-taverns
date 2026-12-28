"use client";

import { useId, useLayoutEffect, useMemo, useRef, useState, type RefObject } from "react";
import styles from "./ScreenTour.module.css";

export type ScreenTourStep = {
  title: string;
  text: string;
  examples?: readonly string[];
  sprite: string;
  target: string;
  placement: "above" | "below" | "right" | "inside";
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

const textSegmenter = typeof Intl.Segmenter === "function"
  ? new Intl.Segmenter(undefined, { granularity: "grapheme" })
  : undefined;

function tourCharacters(text: string) {
  return textSegmenter
    ? Array.from(textSegmenter.segment(text), ({ segment }) => segment)
    : Array.from(text);
}

function TypewriterText({
  text,
  characters,
  offset = 0
}: {
  text: string;
  characters: string[];
  offset?: number;
}) {
  const [visibleCount, setVisibleCount] = useState(0);

  useLayoutEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const start = performance.now();
    let frame = 0;

    function reveal(now: number) {
      const elapsedLetters = Math.floor((now - start - 70) / 16) + 1;
      const count = Math.max(0, Math.min(characters.length, elapsedLetters - offset));
      setVisibleCount(count);
      if (count < characters.length) frame = requestAnimationFrame(reveal);
    }

    function finishWithReducedMotion() {
      if (motion.matches) {
        cancelAnimationFrame(frame);
        setVisibleCount(characters.length);
      }
    }

    if (motion.matches) finishWithReducedMotion();
    else reveal(performance.now());
    motion.addEventListener("change", finishWithReducedMotion);
    return () => {
      cancelAnimationFrame(frame);
      motion.removeEventListener("change", finishWithReducedMotion);
    };
  }, [characters, offset]);

  return (
    <span className={styles.typewriter}>
      <span className={styles.fullText}>{text}</span>
      <span className={styles.typedText} aria-hidden="true">
        {visibleCount === characters.length ? text : characters.slice(0, visibleCount).join("")}
      </span>
    </span>
  );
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
  const nextSpriteRef = useRef<HTMLImageElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const titleId = useId();
  const descriptionId = useId();
  const [hasTarget, setHasTarget] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [sprites, setSprites] = useState<{ current: string; previous?: string }>({
    current: step.sprite
  });
  const spriteLayers = [...new Set([sprites.previous, sprites.current, step.sprite])];
  const dialogueCharacters = useMemo(() => tourCharacters(step.text), [step.text]);
  const exampleCharacters = useMemo(() => step.examples?.map(tourCharacters) ?? [], [step.examples]);
  let nextTextOffset = dialogueCharacters.length;

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  useLayoutEffect(() => {
    titleRef.current?.focus({ preventScroll: true });
  }, [stepIndex]);

  useLayoutEffect(() => {
    if (nextSpriteRef.current?.naturalWidth) {
      setSprites((current) => current.current === step.sprite
        ? current
        : { current: step.sprite, previous: current.current });
    }
  }, [step.sprite]);

  useLayoutEffect(() => {
    if (!isClosing) return;

    const animations = dialogRef.current?.getAnimations?.() ?? [];
    if (animations.length === 0) {
      onClose();
      return;
    }

    let active = true;
    void Promise.allSettled(animations.map((animation) => animation.finished)).then(() => {
      if (active) onClose();
    });
    return () => { active = false; };
  }, [isClosing, onClose]);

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
      const padding = step.placement === "inside" ? 0 : 5;
      const left = Math.max(4, (rect?.left ?? 0) - padding);
      const right = Math.min(width - 4, (rect?.right ?? 0) + padding);
      const top = Math.max(4, (rect?.top ?? 0) - padding);
      const bottom = Math.min(
        height - 4,
        (rect?.bottom ?? 0) + padding,
        top + (step.highlightHeight ?? height)
      );
      const visible = Boolean(rect?.width && rect.height && right > left && bottom > top);
      setHasTarget(visible);

      const panelWidth = panel.offsetWidth;
      const desiredHeight = content.scrollHeight + 2;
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
        if (step.placement === "inside") {
          x = (left + right - panelWidth) / 2;
          maxHeight = Math.max(0, bottom - top - gap * 2);
          const panelHeight = Math.min(desiredHeight, maxHeight);
          const lowerCenter = top + (bottom - top) * 0.7;
          y = Math.max(top + gap, Math.min(lowerCenter - panelHeight / 2, bottom - gap - panelHeight));
        } else if (step.placement === "right" && width - right >= panelWidth + gap + gutter) {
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

      const panelHeight = Math.min(desiredHeight, maxHeight);
      panel.style.setProperty("--tour-panel-height", `${Math.max(0, panelHeight - 2)}px`);
      panel.style.left = `${Math.max(gutter, Math.min(x, width - panelWidth - gutter))}px`;
      panel.style.top = `${Math.max(gutter, Math.min(y, height - panelHeight - gutter))}px`;
      if (!panel.hasAttribute("data-positioned")) {
        panel.dataset.positioned = "";
        titleRef.current?.focus({ preventScroll: true });
      }
    }

    function schedulePosition() {
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(position);
    }

    function onHostTransitionEnd(event: Event) {
      if (event.target instanceof Node && !dialog?.contains(event.target)) schedulePosition();
    }

    const observer = new ResizeObserver(schedulePosition);
    observer.observe(dialog);
    observer.observe(content);
    schedulePosition();
    window.addEventListener("scroll", schedulePosition, true);
    window.addEventListener("transitionend", onHostTransitionEnd, true);
    return () => {
      observer.disconnect();
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedulePosition, true);
      window.removeEventListener("transitionend", onHostTransitionEnd, true);
    };
  }, [step, targetRoot]);

  return (
    <dialog
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      ref={dialogRef}
      className={styles.tour}
      data-closing={isClosing || undefined}
      onCancel={(event) => {
        event.preventDefault();
        setIsClosing(true);
      }}
    >
      <div className={styles.shade} data-visible={!hasTarget} aria-hidden="true" />
      <div
        ref={spotlightRef}
        className={styles.spotlight}
        data-visible={hasTarget}
        aria-hidden="true"
      />
      <div ref={panelRef} className={styles.panel}>
        {spriteLayers.map((src) => src && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={src}
            ref={src === step.sprite ? nextSpriteRef : undefined}
            src={src}
            alt=""
            className={styles.sprite}
            data-pose={src === sprites.current ? "current" : src === step.sprite ? "waiting" : "previous"}
            onLoad={() => {
              if (src === step.sprite) {
                setSprites((current) => current.current === src
                  ? current
                  : { current: src, previous: current.current });
              }
            }}
            onAnimationEnd={() => {
              setSprites((current) => current.previous === src && src !== step.sprite
                ? { current: current.current }
                : current);
            }}
          />
        ))}
        <div className={styles.scrollPanel}>
          <div className={styles.content} ref={contentRef}>
            <header className={styles.header}>
              <div className={styles.stepTitle} key={stepIndex}>
                <p className={styles.speaker}>{speaker}</p>
                <h2 id={titleId} ref={titleRef} tabIndex={-1}>
                  {step.title} <span>{stepIndex + 1} of {stepCount}</span>
                </h2>
              </div>
              <button type="button" className={styles.skip} disabled={isClosing} onClick={() => setIsClosing(true)}>Skip tour</button>
            </header>
            <p id={descriptionId} className={styles.dialogue} key={`dialogue-${stepIndex}`}>
              <TypewriterText text={step.text} characters={dialogueCharacters} />
            </p>
            {step.examples?.length ? (
              <ul className={styles.examples} key={`examples-${stepIndex}`}>
                {step.examples.map((example, index) => {
                  const characters = exampleCharacters[index];
                  const offset = nextTextOffset;
                  nextTextOffset += characters.length;
                  return (
                    <li key={example}>
                      <code><TypewriterText text={example} characters={characters} offset={offset} /></code>
                    </li>
                  );
                })}
              </ul>
            ) : null}
            <footer className={styles.actions}>
              <button type="button" disabled={stepIndex === 0 || isClosing} onClick={() => onNavigate(stepIndex - 1)}>
                Back
              </button>
              {stepIndex + 1 === stepCount ? (
                <button type="button" className={styles.next} disabled={isClosing} onClick={() => setIsClosing(true)}>
                  <span className={styles.actionLabel}>Done</span>
                </button>
              ) : (
                <button type="button" className={styles.next} disabled={isClosing} onClick={() => onNavigate(stepIndex + 1)}>
                  <span className={styles.actionLabel}>Next</span>
                </button>
              )}
            </footer>
          </div>
        </div>
      </div>
    </dialog>
  );
}
