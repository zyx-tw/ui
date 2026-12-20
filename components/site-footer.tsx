"use client";

import { usePathname } from "next/navigation";

import {
  BottomCorners,
  LegalLinks,
  useColumnUnderCorners,
} from "@/registry/zyx/components/corners";
import { enterFooter } from "@/registry/zyx/lib/layout";

// Privacy and Terms, shared by every zyx.tw site at www.zyx.tw. They close
// the page where the column runs under the corners, and stay fixed in the
// corners where it clears them, as the header does.
export function SiteFooter() {
  const under = useColumnUnderCorners(true, usePathname());
  return (
    <BottomCorners
      scrolls={under}
      className={enterFooter}
      links={<LegalLinks />}
    />
  );
}
