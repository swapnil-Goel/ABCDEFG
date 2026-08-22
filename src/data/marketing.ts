import { Banknote, Landmark, MapPin, ShieldCheck, type LucideIcon } from "lucide-react";

export interface HeroValueProp {
  title: string;
  body: string;
  icon: LucideIcon;
}

export const HERO_VALUE_PROPS: HeroValueProp[] = [
  { title: "Intra-campus only", body: "Nothing crosses the gate.", icon: Landmark },
  { title: "Verified students", body: "Institute email, real reviews.", icon: ShieldCheck },
  { title: "Five-minute pickup", body: "Same block, same evening.", icon: MapPin },
  { title: "Pay by the day", body: "Only for the time you need.", icon: Banknote },
];

export const HERO_STATS = [
  { value: "1,240", label: "students on campus" },
  { value: "15", label: "items listed" },
  { value: "9 min", label: "median reply" },
];

export interface HowItWorksStep {
  step: number;
  title: string;
  description: string;
}

export const HOW_IT_WORKS: HowItWorksStep[] = [
  {
    step: 1,
    title: "Verify your campus",
    description:
      "Sign in with your institute email. A one-time code proves you are enrolled — you see only your campus, and only your campus sees you.",
  },
  {
    step: 2,
    title: "Find what you need",
    description:
      "Search by item, category or price. Every result shows the block, the price per day and whether it is free right now.",
  },
  {
    step: 3,
    title: "Request your dates",
    description:
      "Pick a start and end date and send the request. The owner approves it, and you get the pickup point.",
  },
  {
    step: 4,
    title: "Return and review",
    description:
      "Hand it back on the agreed date. Both sides review each other — good renters get approved faster next time.",
  },
];

export interface SafetyPillar {
  title: string;
  description: string;
}

export const SAFETY_PILLARS: SafetyPillar[] = [
  {
    title: "Institute email verification",
    description:
      "Accounts are created only from an approved campus domain, verified by a one-time code sent to that inbox. No outsiders, no anonymous listings.",
  },
  {
    title: "Campus-locked inventory",
    description:
      "You can never see or book an item from another campus. The boundary is a database policy, not a UI filter — it holds even if someone calls the API directly.",
  },
  {
    title: "Deposits held, not spent",
    description:
      "Refundable deposits are agreed up front and shown on every booking, so there is never an argument about the number afterwards.",
  },
  {
    title: "Two-way reviews",
    description:
      "Owners and renters rate each other after every completed booking. Your reputation follows you for as long as you are on campus.",
  },
];

export interface Testimonial {
  quote: string;
  name: string;
  detail: string;
  avatarUrl: string;
}

export const TESTIMONIALS: Testimonial[] = [
  {
    quote:
      "I needed a DSLR for the fest and had one from Zuari Block within twenty minutes. Cheaper than any rental shop in Panaji, and no deposit drama.",
    name: "Ananya Rao",
    detail: "PGDM 2026, GIM",
    avatarUrl: "/images/avatars/u_ananya.svg",
  },
  {
    quote:
      "My cycle sat idle five days a week. It has paid for itself twice over since I listed it.",
    name: "Rohan Iyer",
    detail: "PGDM 2027, GIM",
    avatarUrl: "/images/avatars/u_rohan.svg",
  },
  {
    quote:
      "Everyone on here is a verified student from my own campus. That is the only reason I actually lend out my things.",
    name: "Isha Verma",
    detail: "PGDM-HRM 2026, GIM",
    avatarUrl: "/images/avatars/u_isha.svg",
  },
];

export interface FaqItem {
  question: string;
  answer: string;
}

export const FAQS: FaqItem[] = [
  {
    question: "Can I rent from a different campus?",
    answer:
      "No. CampusSwap is intra-campus by design. Your account is bound to one campus, and browsing, search and booking are all scoped to it. That is what keeps pickup a five-minute walk and keeps the community accountable.",
  },
  {
    question: "How do you verify students?",
    answer:
      "Sign-in sends a six-digit code to your institute email. Only domains registered to a live campus are accepted, so every profile maps to a real enrolled student.",
  },
  {
    question: "What if an item is damaged or not returned?",
    answer:
      "Most listings carry a refundable deposit agreed before pickup. If something goes wrong, raise it from the booking and the campus team steps in with both parties. Repeat offenders lose access.",
  },
  {
    question: "How is the price decided?",
    answer:
      "Owners set their own price per day. Browse shows comparable items in the same category on your campus, so pricing stays realistic without us setting it.",
  },
  {
    question: "Is there a fee to list an item?",
    answer:
      "Listing is free. Nothing is charged while a listing simply sits on the marketplace.",
  },
  {
    question: "My campus isn't on CampusSwap yet.",
    answer:
      "We launch one campus at a time, each with a student team running the first weeks. Ask your student council to get in touch and we will start the waitlist for your institute.",
  },
];

export const CAMPUS_STATS = [
  { value: "15", label: "Items listed this term" },
  { value: "₹1.2L", label: "Saved versus buying" },
  { value: "9 min", label: "Median owner response" },
  { value: "4.8 / 5", label: "Average rental rating" },
];
