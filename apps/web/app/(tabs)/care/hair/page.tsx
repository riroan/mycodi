"use client";
import { CareNav } from "@/components/CareNav";
import { Page } from "@/components/ui";
import { Hair } from "../GroomViews";

export default function HairPage() {
  return (
    <Page title="헤어" sub={<CareNav />}>
      <Hair />
    </Page>
  );
}
