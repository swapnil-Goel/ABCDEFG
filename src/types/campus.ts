/** A campus is the hard boundary of the marketplace. Nothing crosses it. */
export interface Campus {
  id: string;
  /** URL-safe identifier, e.g. "gim-goa". */
  slug: string;
  name: string;
  shortName: string;
  city: string;
  state: string;
  /** Email domains permitted to join this campus. */
  allowedEmailDomains: string[];
  isLive: boolean;
  stats: {
    students: number;
    activeListings: number;
    avgResponseMinutes: number;
  };
}
