import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

const base = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
} as const;

export const CheckIcon = (p: IconProps) => (
  <svg {...base} strokeWidth={3.5} {...p}><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
);
export const ArrowLeftIcon = (p: IconProps) => (
  <svg {...base} strokeWidth={3} {...p}><path d="M19 12H5M11 6l-6 6 6 6" /></svg>
);
export const CloseIcon = (p: IconProps) => (
  <svg {...base} strokeWidth={3} {...p}><path d="M6 6l12 12M18 6L6 18" /></svg>
);
export const EyeIcon = (p: IconProps) => (
  <svg {...base} strokeWidth={2.2} {...p}>
    <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);
export const InfoIcon = (p: IconProps) => (
  <svg {...base} strokeWidth={2.4} {...p}><circle cx="12" cy="12" r="10" /><path d="M12 11v6M12 7.5v.5" /></svg>
);
export const PlusIcon = (p: IconProps) => (
  <svg {...base} strokeWidth={3} {...p}><path d="M12 5v14M5 12h14" /></svg>
);
export const UploadIcon = (p: IconProps) => (
  <svg {...base} strokeWidth={2.4} {...p}><path d="M12 15V4M7 9l5-5 5 5M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4" /></svg>
);
export const GoogleIcon = (p: IconProps) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...p}>
    <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.4h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.9c2.3-2.1 3.5-5.2 3.5-8.7z" />
    <path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.7-5H1.3v3.1A12 12 0 0 0 12 24z" />
    <path fill="#FBBC05" d="M5.3 14.3a7.2 7.2 0 0 1 0-4.6V6.6h-4a12 12 0 0 0 0 10.8l4-3.1z" />
    <path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.3 6.6l4 3.1c.9-2.9 3.6-4.9 6.7-4.9z" />
  </svg>
);
