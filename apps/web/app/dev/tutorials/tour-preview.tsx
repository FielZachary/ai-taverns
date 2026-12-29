"use client";

import { useRef, useState } from "react";
import { Menu, Send } from "lucide-react";
import type { GameMessage } from "@/lib/game-types";
import { MessageLog } from "@/components/playing/MessageLog";
import { ScreenTour, type ScreenTourStep } from "@/components/tours/ScreenTour";
import { dwarfPoses, dwarfSprite, playScreenTour } from "@/components/tours/play-screen-tour";
import { MessageGrant } from "./message-grant";
import { MessageWheel, MessageWheelGraphic } from "./message-wheel";
import styles from "./tour-preview.module.css";

const messageAllowanceStep: ScreenTourStep = {
  title: "Free Messages",
  target: "free-messages",
  placement: "above",
  sprite: dwarfSprite("02-small-toast"),
  text: "Ye start with 25 free messages. Come back after two hours and we’ll add 25 more. Anything ye haven’t used stays in yer balance. Run out before then? Give the wheel a spin for a few more."
};

const wheelStep: ScreenTourStep = {
  title: "Bonus Wheel",
  target: "bonus-wheel",
  placement: "below",
  sprite: dwarfSprite("05-laughing"),
  text: "Down to zero? Give this wheel a spin. Any messages ye win stay in yer balance. The next 25 stack on top when ye come back after two hours. If ye’ve got 7 left, that makes 32."
};

const developerChatStep = playScreenTour[playScreenTour.length - 1];
const previewSteps = [
  ...playScreenTour.slice(0, 2),
  messageAllowanceStep,
  ...playScreenTour.slice(2, -1),
  { ...developerChatStep, text: "Something broken, or got an idea for the game? Send the developer a note right here. Then I’ll show ye what it looks like when free messages land in yer balance." },
  wheelStep
];
const wheelStepIndex = previewSteps.length - 1;
type PreviewMode = "tour" | "wheel" | "grant";
const sampleGrant = { previous: 7, added: 25 };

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
  const [mode, setMode] = useState<PreviewMode>("tour");
  const params = new URLSearchParams({ frame: "1", step: String(step), pose });
  if (mode !== "tour") params.set(mode, "1");

  return (
    <main className={styles.preview}>
      <header className={styles.toolbar}>
        <h1>Play screen tour</h1>
        <label>
          Step
          <select aria-label="Step" value={mode === "tour" ? step : ""} onChange={(event) => {
            setStep(Number(event.target.value));
            setMode("tour");
          }}>
            {mode !== "tour" ? <option value="" disabled>{mode === "grant" ? "Grant preview" : "Wheel preview"}</option> : null}
            {previewSteps.map((item, index) => <option key={item.title} value={index}>{index + 1}. {item.title}</option>)}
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
        <button type="button" onClick={() => { setMode("wheel"); setReset(reset + 1); }}>
          Preview wheel
        </button>
        <button type="button" onClick={() => { setMode("grant"); setReset(reset + 1); }}>
          Preview message grant
        </button>
        <button type="button" onClick={() => { setStep(0); setPose(""); setMode("tour"); setReset(reset + 1); }}>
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
  mode,
  pose
}: {
  initialStep: number;
  mode: PreviewMode;
  pose?: (typeof dwarfPoses)[number];
}) {
  const root = useRef<HTMLElement>(null);
  const [index, setIndex] = useState<number | undefined>(
    mode === "tour" ? (initialStep < previewSteps.length ? initialStep : 0) : undefined
  );
  const [balance, setBalance] = useState(
    mode === "grant" ? sampleGrant.previous + sampleGrant.added : mode === "wheel" ? 0 : 25
  );
  const [wheelOpen, setWheelOpen] = useState(mode === "wheel");
  const [grantOpen, setGrantOpen] = useState(mode === "grant");
  const [grantShownInTour, setGrantShownInTour] = useState(false);
  const [drawerRequested, setDrawerRequested] = useState(false);
  const tourStep = index === undefined || grantOpen ? undefined : previewSteps[index];
  const drawerOpen = drawerRequested || Boolean(tourStep && "group" in tourStep && tourStep.group === "adventures");

  function navigateTour(nextIndex: number) {
    if (nextIndex === wheelStepIndex) {
      setBalance(sampleGrant.previous + sampleGrant.added);
      setGrantShownInTour(true);
      setGrantOpen(true);
      return;
    }
    setIndex(nextIndex);
  }

  function dismissGrant() {
    setGrantOpen(false);
    if (mode === "tour") setIndex(wheelStepIndex);
  }

  return (
    <main className={styles.stage} ref={root} data-tour-active={Boolean(tourStep) || undefined}>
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
            <div className={styles.messageStatusArea}>
              <span className={styles.messageStatus} data-tour-target="free-messages">
                {balance} messages remaining, new messages available in {mode === "grant" || grantShownInTour ? "2h" : "1h 39m"}
              </span>
              {balance === 0 ? (
                <button className={styles.openWheel} type="button" onClick={() => setWheelOpen(true)}>
                  Spin for extra messages
                </button>
              ) : null}
            </div>
            <button className="dice-roll-button" type="button" data-tour-target="dice">Dice</button>
          </div>
          <div className="turn-form-input-wrap" data-tour-target="chatbox">
            <textarea rows={3} aria-label="Sample chatbox" placeholder="Speak, search, attack, bargain…" />
            <button type="submit" className="turn-submit-arrow" aria-label="Send"><Send size={16} /></button>
          </div>
        </form>
      </section>
      {tourStep?.target === wheelStep.target ? (
        <div className={styles.tourWheel} data-tour-target="bonus-wheel">
          <MessageWheelGraphic />
        </div>
      ) : null}
      {tourStep && index !== undefined ? (
        <ScreenTour
          speaker="Tavern Guide"
          step={pose ? { ...tourStep, sprite: dwarfSprite(pose) } : tourStep}
          stepIndex={index}
          stepCount={previewSteps.length}
          targetRoot={root}
          onNavigate={navigateTour}
          onClose={() => setIndex(undefined)}
        />
      ) : null}
      <MessageGrant
        open={grantOpen}
        onClose={dismissGrant}
        onContinue={() => {
          dismissGrant();
          if (mode === "grant") setWheelOpen(true);
        }}
        {...sampleGrant}
      />
      <MessageWheel
        open={wheelOpen}
        onClose={() => setWheelOpen(false)}
        onAward={(amount) => setBalance((current) => current + amount)}
      />
    </main>
  );
}
