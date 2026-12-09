"use client";
import { CareNav } from "@/components/CareNav";
import { Page } from "@/components/ui";
import { Skin } from "../GroomViews";

export default function SkinPage() {
  return (
    <Page title="피부" sub={<CareNav />}>
      <Skin />
    </Page>
  );
}
