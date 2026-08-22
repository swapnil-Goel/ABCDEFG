import { Handshake, Headphones, Lock, MapPin, ShieldCheck, type LucideIcon } from "lucide-react";

export interface TrustSignal {
  title: string;
  caption: string;
  icon: LucideIcon;
}

export const TRUST_SIGNALS: TrustSignal[] = [
  { title: "Verified students only", caption: "Institute email required", icon: ShieldCheck },
  { title: "Deposits held", caption: "Released on return", icon: Lock },
  { title: "On-campus pickup", caption: "Never leaves the gate", icon: MapPin },
  { title: "Two-way reviews", caption: "Reputation you keep", icon: Handshake },
  { title: "Student support", caption: "Run by your campus team", icon: Headphones },
];
