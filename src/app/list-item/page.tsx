import type { Metadata } from "next";
import { ListingForm } from "./listing-form";
import { PageShell } from "@/components/shared/page-shell";
import { requireUser } from "@/server/auth";
import { appMode } from "@/config/env";
import { HOME_CAMPUS } from "@/data/campuses";

export const metadata: Metadata = {
  title: "List an item",
  description: "Put something you already own to work for the students around you.",
};

export default async function ListItemPage() {
  await requireUser("/list-item");

  return (
    <PageShell
      eyebrow="Earn from what you own"
      title="List an item"
      description={`It takes about a minute. Only students at ${HOME_CAMPUS.shortName} will see it, and you approve every request yourself.`}
    >
      <ListingForm demoMode={appMode === "demo"} />
    </PageShell>
  );
}
