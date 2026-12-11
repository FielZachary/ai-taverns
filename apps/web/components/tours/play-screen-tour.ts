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
    text: "Welcome in! Read the Dungeon Master’s narration here to see what’s happening and how the world responds to your actions."
  },
  {
    title: "Chatbox and Send",
    target: "chatbox",
    placement: "above",
    sprite: dwarfSprite("07-confident"),
    text: "Write what your character does here. Put what they say in quotation marks, then use the send arrow.",
    examples: ['I wave at the innkeeper. "Any rooms left?"']
  },
  {
    title: "Talk to the DM",
    target: "chatbox",
    placement: "above",
    sprite: dwarfSprite("03-thoughtful"),
    text: "Have a question as the player? Start your message with OOC: or DM: to address the Dungeon Master out of character.",
    examples: ["OOC: How does a Perception check work?", "DM: Can you recap what I saw?"]
  },
  {
    title: "Dice",
    target: "dice",
    placement: "above",
    sprite: dwarfSprite("07-confident"),
    text: "When the Dungeon Master asks you to roll, use Dice to open the dice roller."
  },
  {
    title: "Player Resources",
    target: "player-resources",
    placement: "right",
    group: "adventures",
    sprite: dwarfSprite("01-idle-resting"),
    text: "Come here for your character sheet, inventory, weapons and spells, combat cheat sheet, NPC cards, and lore."
  },
  {
    title: "Customize Prompt",
    target: "customize-prompt",
    placement: "right",
    group: "adventures",
    sprite: dwarfSprite("03-thoughtful"),
    text: "This is where the campaign owner can change the AI narrator’s instructions. The defaults are ready to play."
  },
  {
    title: "Chat w/ Developer",
    target: "developer-chat",
    placement: "right",
    group: "adventures",
    sprite: dwarfSprite("05-laughing"),
    text: "Found a bug or have feedback? Use this to message the developer from this campaign."
  }
];
