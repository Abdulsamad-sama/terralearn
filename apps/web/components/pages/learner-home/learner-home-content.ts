/**
 * The words on a child's home in the learning app (learn.terralearn.org),
 * edited in /admin → Learning app home. The learning app reads them, with
 * the Learning Library's subjects, from /api/learn/home.
 */
export type LearnerHomeContent = {
  greeting: { line: string };
  challenge: { show: boolean; label: string; prompt: string; buttonLabel: string; doneMessage: string };
  headings: {
    continueLabel: string;
    library: string;
    libraryIntro: string;
    recommended: string;
    journey: string;
    badges: string;
    favourites: string;
    favouritesEmpty: string;
    progressIntro: string;
  };
};

export const DEFAULT_LEARNER_HOME: LearnerHomeContent = {
  greeting: { line: "Ready for today’s adventure?" },
  challenge: {
    show: false,
    label: "Challenge of the week",
    prompt: "",
    buttonLabel: "I did it!",
    doneMessage: "Well done! A new challenge is coming soon.",
  },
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
