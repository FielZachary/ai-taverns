import type { ScreenTourStep } from "./ScreenTour";

const dwarfPath = "/tours/dwarf";

export const dwarfPoses = [
  "01-idle-resting",
  "02-small-toast",
  "03-thoughtful",
  "04-guarded",
  "05-laughing",
  "06-sighing",
  "07-confident"
] as const;

export function dwarfSprite(pose: (typeof dwarfPoses)[number]) {
  return `${dwarfPath}/${pose}.webp`;
}

export const playScreenTour: readonly ScreenTourStep[] = [
  {
    title: "Story log",
    target: "story-log",
    placement: "below",
    highlightHeight: 150,
    sprite: dwarfSprite("02-small-toast"),
    text: "Come on in. See the story up here? This is where the Dungeon Master tells you what’s happening and what comes of the choices you make."
  },
  {
    title: "Chatbox and Send",
    target: "chatbox",
    placement: "above",
    sprite: dwarfSprite("07-confident"),
    text: "Your turn? Tell the DM what your character does right here. Put anything they say in quotes, then tap the send arrow.",
    examples: ['I lean on the bar. "Got a room for the night?"']
  },
  {
    title: "Talk to the DM",
    target: "chatbox",
    placement: "above",
    sprite: dwarfSprite("03-thoughtful"),
    text: "Need to ask the DM something as yourself? Start with OOC: or DM: so they know you’re speaking out of character.",
    examples: ["OOC: How does a Perception check work?", "DM: Can you remind me what I saw upstairs?"]
  },
  {
    title: "Dice",
    target: "dice",
    placement: "above",
    sprite: dwarfSprite("07-confident"),
    text: "If the DM asks you to roll, that Dice button is where you’ll find your dice. Here’s hoping they’re kind to you."
  },
  {
    title: "Player Resources",
    target: "player-resources",
    placement: "right",
    group: "adventures",
    sprite: dwarfSprite("01-idle-resting"),
    text: "Forgot what’s in your pack or how a spell works? Look in Player Resources. Your character sheet, combat cheat sheet, NPC cards, and lore are here too."
  },
  {
    title: "Customize Prompt",
    target: "customize-prompt",
    placement: "right",
    group: "adventures",
    sprite: dwarfSprite("03-thoughtful"),
    text: "If it’s your campaign, you can tell the narrator how you’d like it to run the game here. Feel free to leave it as is and get straight to the adventure."
  },
  {
    title: "Chat w/ Developer",
    target: "developer-chat",
    placement: "right",
    group: "adventures",
    sprite: dwarfSprite("05-laughing"),
    text: "If something breaks or you’ve got an idea for the game, you can send the developer a note from here. That’s the tour. Your adventure’s waiting."
  }
];
