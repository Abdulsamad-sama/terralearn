import localFont from "next/font/local";
import {
  Baloo_2,
  Bricolage_Grotesque,
  Caveat,
  DM_Serif_Display,
  Fredoka,
  Geist,
  Gelasio,
  Inter,
  Lora,
  Montserrat,
  Nunito,
  Patrick_Hand,
  Playfair_Display,
  Poppins,
  Quicksand,
  Sora,
  Space_Grotesk,
} from "next/font/google";

/*
 * Every font the website can show, in one place.
 *
 * The first group is used by the page designs, so visitors' browsers fetch
 * those straight away (preload). The second group is only there so editors
 * can pick them in /admin: `preload: false` means a visitor downloads one of
 * these only when a page actually uses it. A long list therefore costs
 * nothing until a font is chosen.
 *
 * Adding a font: load it below with `preload: false` and a `--font-face-…`
 * variable, add it to siteFontVariables, then add it to FONT_CHOICES in
 * components/pages/site-wide/font-choices.ts and to app/globals.css.
 */

// ── Used by the designs ────────────────────────────────────────────────
const geist = Geist({ subsets: ["latin"], variable: "--font-geist-sans" });
const gelasio = Gelasio({
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-gelasio",
});
const nunito = Nunito({
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "600", "700", "800", "900"],
  variable: "--font-nunito",
});
// Cabinet Grotesk (Fontshare, ITF Free Font License), served from this site.
const cabinet = localFont({
  src: [
    { path: "./CabinetGrotesk-Bold.woff2", weight: "700", style: "normal" },
    {
      path: "./CabinetGrotesk-Extrabold.woff2",
      weight: "800",
      style: "normal",
    },
  ],
  display: "swap",
  variable: "--font-cabinet",
});
const sora = Sora({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-sora",
});

// ── Extra choices for editors (downloaded only when used) ──────────────
const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  display: "swap",
  preload: false,
  variable: "--font-face-bricolage",
});
const fredoka = Fredoka({
  subsets: ["latin"],
  display: "swap",
  preload: false,
  variable: "--font-face-fredoka",
});
const baloo = Baloo_2({
  subsets: ["latin"],
  display: "swap",
  preload: false,
  variable: "--font-face-baloo",
});
const poppins = Poppins({
  subsets: ["latin"],
  display: "swap",
  preload: false,
  weight: ["400", "500", "600", "700", "800", "900"],
  style: ["normal", "italic"],
  variable: "--font-face-poppins",
});
const montserrat = Montserrat({
  subsets: ["latin"],
  display: "swap",
  preload: false,
  style: ["normal", "italic"],
  variable: "--font-face-montserrat",
});
const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  preload: false,
  style: ["normal", "italic"],
  variable: "--font-face-inter",
});
const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  display: "swap",
  preload: false,
  variable: "--font-face-space-grotesk",
});
const quicksand = Quicksand({
  subsets: ["latin"],
  display: "swap",
  preload: false,
  variable: "--font-face-quicksand",
});
const playfair = Playfair_Display({
  subsets: ["latin"],
  display: "swap",
  preload: false,
  style: ["normal", "italic"],
  variable: "--font-face-playfair",
});
const lora = Lora({
  subsets: ["latin"],
  display: "swap",
  preload: false,
  style: ["normal", "italic"],
  variable: "--font-face-lora",
});
const dmSerif = DM_Serif_Display({
  subsets: ["latin"],
  display: "swap",
  preload: false,
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-face-dm-serif",
});
const caveat = Caveat({
  subsets: ["latin"],
  display: "swap",
  preload: false,
  variable: "--font-face-caveat",
});
const patrickHand = Patrick_Hand({
  subsets: ["latin"],
  display: "swap",
  preload: false,
  weight: "400",
  variable: "--font-face-patrick-hand",
});

/** Put on <html> (website) or a wrapper (admin) so every font is available. */
export const siteFontVariables = [
  geist,
  gelasio,
  nunito,
  cabinet,
  sora,
  bricolage,
  fredoka,
  baloo,
  poppins,
  montserrat,
  inter,
  spaceGrotesk,
  quicksand,
  playfair,
  lora,
  dmSerif,
  caveat,
  patrickHand,
]
  .map((font) => font.variable)
  .join(" ");
