export interface NavItem {
  label: string;
  href: string;
  /** Only rendered for a signed-in student. */
  protected?: boolean;
}

export const PRIMARY_NAV: NavItem[] = [
  { label: "Browse", href: "/browse" },
  { label: "List an item", href: "/list-item", protected: true },
  { label: "My bookings", href: "/bookings", protected: true },
  { label: "How it works", href: "/how-it-works" },
  { label: "Safety", href: "/safety" },
];

export const FOOTER_NAV: { title: string; items: NavItem[] }[] = [
  {
    title: "Marketplace",
    items: [
      { label: "Browse items", href: "/browse" },
      { label: "List an item", href: "/list-item" },
      { label: "My bookings", href: "/bookings" },
      { label: "My account", href: "/account" },
    ],
  },
  {
    title: "Company",
    items: [
      { label: "How it works", href: "/how-it-works" },
      { label: "Safety & trust", href: "/safety" },
    ],
  },
];

/** Routes that require a session. Enforced in middleware.ts and in each page. */
export const PROTECTED_ROUTE_PREFIXES = ["/list-item", "/bookings", "/account"];

export const AUTH_ROUTES = {
  login: "/login",
  callback: "/auth/callback",
  signOut: "/auth/sign-out",
  afterLogin: "/browse",
  afterLogout: "/",
} as const;
