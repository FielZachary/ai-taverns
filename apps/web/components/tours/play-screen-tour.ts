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
    text: "Greetings friend! This is where you'll find yer' chat history with the dungeon master and where all the fun happens aye?"
  },
  {
    title: "Chatbox and Send",
    target: "chatbox",
    placement: "above",
    sprite: dwarfSprite("07-confident"),
    text: "Yer turn, friend! Tell the Dungeon Master what your character does right down here. If they’ve got something to say, put it in quotes and hit that little arrow.",
    examples: ['I lean on the bar. "Got a room for the night?"']
  },
  {
    title: "Talk to the DM",
    target: "chatbox",
    placement: "above",
    sprite: dwarfSprite("03-thoughtful"),
    text: "Got a question of yer own? Start with OOC: or DM: and ask away. That lets the Dungeon Master know it’s you talkin’ out of character.",
    examples: ["OOC: How does a Perception check work?", "DM: Can you remind me what I saw upstairs?"]
  },
  {
    title: "Dice",
    target: "dice",
    placement: "above",
    sprite: dwarfSprite("07-confident"),
    text: "When the Dungeon Master asks for a roll, give that Dice button a tap. Then we’ll see if luck’s on yer side, aye?"
  },
  {
    title: "Player Resources",
    target: "player-resources",
    placement: "right",
    group: "adventures",
    sprite: dwarfSprite("01-idle-resting"),
    text: "Can’t remember what’s in yer pack? Take a peek in Player Resources. Yer character sheet, spells, and combat cheat sheet are there too, along with the lore and a few notes on the folks you’ve met."
  },
  {
    title: "Customize Prompt",
    target: "customize-prompt",
    placement: "right",
    group: "adventures",
    sprite: dwarfSprite("03-thoughtful"),
    text: "Well, I'll be honest, there might be a chance that our prompts aren't to yer liking so we made this! In here you can tell the Dungeon Master how you'd like to run the game. You’re welcome to fiddle with it later. There’s an adventure waitin’ for you now."
  },
  {
    title: "Chat w/ Developer",
    target: "developer-chat",
    placement: "right",
    group: "adventures",
    sprite: dwarfSprite("05-laughing"),
    text: "Something broken, or got an idea for the game? Send the developer a note right here. And that’s the lot, friend. Let’s see what trouble you get into, aye?"
  }
];
