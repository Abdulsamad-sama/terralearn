import type { HomeWords } from "./feed";

/** Used only when the website can't be reached (the real words are edited in /admin → Learning app home). */
export const DEFAULT_WORDS: HomeWords = {
  greeting: { line: "Ready for today’s adventure?" },
  challenge: { show: false, label: "Challenge of the week", prompt: "", buttonLabel: "I did it!", doneMessage: "Well done!" },
  headings: {
    continueLabel: "Continue learning",
    library: "Explore the Learning Library",
    libraryIntro: "Every subject on TerraLearn. More subjects are on the way.",
    recommended: "Picked for your class",
    journey: "My learning journey",
    badges: "My badges",
    favourites: "My favourites",
    favouritesEmpty: "Tap the heart on any story to save it here.",
    progressIntro: "Everything you’ve watched and earned on TerraLearn.",
  },
};
