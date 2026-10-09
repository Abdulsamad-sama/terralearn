export type NavItem = {
  readonly label: string;
  readonly href: string;
};

export const SITE_NAV = [
  { label: "Explore", href: "/explore" },
  { label: "About", href: "/about" },
  { label: "Impact", href: "/impact" },
  { label: "Schools & Partners", href: "/partners" },
  { label: "Courses", href: "/courses" },
] as const satisfies readonly NavItem[];

export const SITE_CTA = {
  label: "Get involved",
  href: "/get-involved",
} as const satisfies NavItem;

export const FOOTER_LINKS = [
  { label: "Explore", href: "/explore" },
  { label: "About", href: "/about" },
  { label: "Impact", href: "/impact" },
  { label: "Schools & Partners", href: "/partners" },
  { label: "Courses", href: "/courses" },
  { label: "Get involved", href: "/get-involved" },
  { label: "Contact", href: "/contact" },
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms of Service", href: "/terms" },
] as const satisfies readonly NavItem[];

export const STAFF_LOGIN = {
  label: "Staff login",
  href: "/login",
} as const satisfies NavItem;
