"use client";

import { useRef, useState } from "react";
import { Menu, Send } from "lucide-react";
import type { GameMessage } from "@/lib/game-types";
import { MessageLog } from "@/components/playing/MessageLog";
import { ScreenTour } from "@/components/tours/ScreenTour";
import { dwarfPoses, dwarfSprite, playScreenTour } from "@/components/tours/play-screen-tour";
import styles from "./tour-preview.module.css";

const sampleMessages: GameMessage[] = [{
  id: "preview-opening",
  role: "dm",
  content: "Rain taps against the shutters of the Lantern and Kettle. The innkeeper wipes down the far end of the bar. A sealed letter sits beside an untouched drink.\n\n“The courier left this for you,” she says. “He asked me to tell you he’d be back before dusk.” Outside, the last light fades.",
  createdAt: "2026-01-01T00:00:00Z"
}];

export function TourPreview() {
  const [step, setStep] = useState(0);
  const [pose, setPose] = useState("");
  const [viewport, setViewport] = useState("desktop");
  const [reset, setReset] = useState(0);
  const params = new URLSearchParams({ frame: "1", step: String(step), pose });

  return (
    <main className={styles.preview}>
      <header className={styles.toolbar}>
        <h1>Play screen tour</h1>
        <label>
          Step
          <select aria-label="Step" value={step} onChange={(event) => setStep(Number(event.target.value))}>
            {playScreenTour.map((item, index) => <option key={item.title} value={index}>{index + 1}. {item.title}</option>)}
          </select>
        </label>
        <label>
          Dwarf pose
          <select aria-label="Dwarf pose" value={pose} onChange={(event) => setPose(event.target.value)}>
            <option value="">From step</option>
            {dwarfPoses.map((name) => <option key={name}>{name}</option>)}
          </select>
        </label>
        <label>
          Viewport
          <select aria-label="Viewport" value={viewport} onChange={(event) => setViewport(event.target.value)}>
            <option value="desktop">Desktop</option>
            <option value="mobile">Mobile</option>
          </select>
        </label>
        <button type="button" onClick={() => { setStep(0); setPose(""); setReset(reset + 1); }}>
          Reset tour
        </button>
      </header>
      <iframe
        key={reset}
        title="Tour preview"
        src={`/dev/tutorials?${params}`}
        className={`${styles.frame} ${viewport === "mobile" ? styles.mobileFrame : ""}`}
      />
    </main>
  );
}

export function TourPreviewStage({
  initialStep,
  pose
}: {
  initialStep: number;
  pose?: (typeof dwarfPoses)[number];
}) {
  const root = useRef<HTMLElement>(null);
  const [index, setIndex] = useState<number | undefined>(initialStep);
  const [drawerRequested, setDrawerRequested] = useState(false);
  const tourStep = index === undefined ? undefined : playScreenTour[index];
  const drawerOpen = drawerRequested || tourStep?.group === "adventures";

  return (
    <main className={styles.stage} ref={root} data-tour-target="game-screen" data-tour-active={Boolean(tourStep) || undefined}>
      <button
        className="mobile-sidebar-toggle"
        type="button"
        aria-label="Open adventures drawer"
        aria-expanded={drawerOpen}
        onClick={() => setDrawerRequested(true)}
      >
        <Menu size={20} />
      </button>
      {drawerOpen ? (
        <button className="mobile-sidebar-backdrop" type="button" aria-label="Close adventures drawer" onClick={() => setDrawerRequested(false)} />
      ) : null}
      <aside className={`chat-sidebar ${drawerOpen ? "mobile-open" : ""}`} data-tour-scroll>
        <div className="chat-sidebar-header"><h2 className="adventures-title">Adventures</h2></div>
        <p className={styles.adventure}>The Courier at Dusk</p>
        <div className="chat-sidebar-actions">
          <button className="player-resources-button" type="button" data-tour-target="developer-chat">Chat w/ Developer</button>
          <button className="player-resources-button" type="button">Join Discord</button>
          <button className="player-resources-button" type="button" data-tour-target="customize-prompt">Customize Prompt</button>
          <button className="player-resources-button" type="button" data-tour-target="player-resources">Player Resources</button>
        </div>
      </aside>
      <section className={styles.story}>
        <MessageLog messages={sampleMessages} isSending={false} />
        <form className="turn-form" onSubmit={(event) => event.preventDefault()}>
          <div className="turn-action-bar">
            <button className="dice-roll-button" type="button" data-tour-target="dice">Dice</button>
          </div>
          <div className="turn-form-input-wrap" data-tour-target="chatbox">
            <textarea rows={3} aria-label="Sample chatbox" placeholder="Speak, search, attack, bargain…" />
            <button type="submit" className="turn-submit-arrow" aria-label="Send"><Send size={16} /></button>
          </div>
        </form>
      </section>
      {tourStep && index !== undefined ? (
        <ScreenTour
          speaker="Tavern Guide"
          step={pose ? { ...tourStep, sprite: dwarfSprite(pose) } : tourStep}
          stepIndex={index}
          stepCount={playScreenTour.length}
          targetRoot={root}
          onNavigate={setIndex}
          onClose={() => setIndex(undefined)}
        />
      ) : null}
    </main>
  );
}
