/**
 * The 17 Sustainable Development Goals with their official UN colours and
 * TerraLearn's line icons. Fixed by goal number, so editors only add the
 * content in /admin → SDG goals. `darkText` marks the light colours, where
 * the number and icon are dark for readability. The learning app keeps a
 * copy of this list (apps/learn/lib/learner/sdg-goals.ts).
 */
export type SdgGoalStyle = { number: number; name: string; slug: string; colour: string; darkText: boolean; icon: string };

export const SDG_ICONS: Record<string, string> = {
  home: '<path d="M3 11 12 3l9 8M5 9v12h14V9M10 21v-6h4v6"/>',
  wheat: '<path d="M12 22V9M12 9c-2-1-3-3-3-5 2 0 3 1 3 3 0-2 1-3 3-3 0 2-1 4-3 5zM12 15c-2-1-4-1-5-3 2-1 4 0 5 1M12 15c2-1 4-1 5-3-2-1-4 0-5 1"/>',
  heart: '<path d="M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.8-8 11-8 11z"/><path d="M5 12h3l2-3 3 5 2-2h4"/>',
  book: '<path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2zM22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z"/>',
  equal: '<path d="M5 9h14M5 15h14"/>',
  drop: '<path d="M12 2.7S5 10 5 15a7 7 0 0 0 14 0c0-5-7-12.3-7-12.3z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  growth: '<path d="M3 21h18M6 17v-4M11 17V9M16 17v-6M4 9l6-5 4 3 6-5M16 2h4v4"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  arrows: '<path d="M7 3v18M3 7l4-4 4 4M17 21V3M13 17l4 4 4-4"/>',
  city: '<path d="M3 21h18M5 21V8l5-3v16M10 21V3h9v18M14 7h1M14 11h1M14 15h1"/>',
  recycle: '<path d="M3 12a9 9 0 0 1 15-6.7L21 8M21 3v5h-5M21 12a9 9 0 0 1-15 6.7L3 16M3 21v-5h5"/>',
  globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20"/>',
  fish: '<path d="M2 12s4-6 11-6c4 0 7 3 9 6-2 3-5 6-9 6-7 0-11-6-11-6zM2 12l-1-3M2 12l-1 3"/><circle cx="16" cy="11" r="1"/>',
  tree: '<path d="M12 22v-6M7 16h10l-5-7 4 1-4-7-4 7 4-1z"/>',
  scale: '<path d="M12 3v18M7 21h10M5 7h14M5 7l-3 7a3 3 0 0 0 6 0zM19 7l-3 7a3 3 0 0 0 6 0zM12 3l-2 4h4z"/>',
  link: '<circle cx="8" cy="12" r="5"/><circle cx="16" cy="12" r="5"/>',
};

const g = (number: number, name: string, slug: string, colour: string, icon: string, darkText = false): SdgGoalStyle => ({
  number, name, slug, colour, icon, darkText,
});

export const SDG_GOALS: readonly SdgGoalStyle[] = [
  g(1, "No Poverty", "no-poverty", "#e5243b", "home"),
  g(2, "Zero Hunger", "zero-hunger", "#dda63a", "wheat", true),
  g(3, "Good Health and Well-being", "good-health-and-well-being", "#4c9f38", "heart"),
  g(4, "Quality Education", "quality-education", "#c5192d", "book"),
  g(5, "Gender Equality", "gender-equality", "#ff3a21", "equal"),
  g(6, "Clean Water and Sanitation", "clean-water-and-sanitation", "#26bde2", "drop", true),
  g(7, "Affordable and Clean Energy", "affordable-and-clean-energy", "#fcc30b", "sun", true),
  g(8, "Decent Work and Economic Growth", "decent-work-and-economic-growth", "#a21942", "growth"),
  g(9, "Industry, Innovation and Infrastructure", "industry-innovation-and-infrastructure", "#fd6925", "gear"),
  g(10, "Reduced Inequalities", "reduced-inequalities", "#dd1367", "arrows"),
  g(11, "Sustainable Cities and Communities", "sustainable-cities-and-communities", "#fd9d24", "city", true),
  g(12, "Responsible Consumption and Production", "responsible-consumption-and-production", "#bf8b2e", "recycle"),
  g(13, "Climate Action", "climate-action", "#3f7e44", "globe"),
  g(14, "Life Below Water", "life-below-water", "#0a97d9", "fish"),
  g(15, "Life on Land", "life-on-land", "#56c02b", "tree", true),
  g(16, "Peace, Justice and Strong Institutions", "peace-justice-and-strong-institutions", "#00689d", "scale"),
  g(17, "Partnerships for the Goals", "partnerships-for-the-goals", "#19486a", "link"),
];

export function sdgStyle(number: number): SdgGoalStyle | undefined {
  return SDG_GOALS.find((goal) => goal.number === number);
}
