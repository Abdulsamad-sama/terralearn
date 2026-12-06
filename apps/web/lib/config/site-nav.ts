export type NavItem = {
  readonly label: string;
  readonly href: string;
};

export const STAFF_LOGIN = {
  label: "Staff login",
  href: "/admin",
} as const satisfies NavItem;
