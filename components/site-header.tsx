"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  cornerLink,
  CornerTip,
  TopCorners,
  useColumnUnderCorners,
} from "@/registry/zyx/components/corners";
import { enterRow } from "@/registry/zyx/lib/layout";

// The mark top left goes to www.zyx.tw, and the trail beside it reads
// `/ UI` on the home page and `/ UI / INPUT` on a component's page. The
// section link and the theme link sit top right, both text.
export function SiteHeader({
  titles,
}: {
  /** Each component page's title by name. */
  titles: Record<string, string>;
}) {
  // "/input", "/input/" or "/input.html" all name the input page.
  const pathname = usePathname();
  const name = pathname.replace(/^\/|\/$|\.html$/g, "");
  const title = titles[name];
  // A solid band only where the column runs under the corners (a phone);
  // on a wide screen the page scrolls under clear corners.
  const under = useColumnUnderCorners(true, pathname);
  return (
    <TopCorners
      scrolls={under}
      trail={[{ label: "UI", href: "/" }, ...(title ? [{ label: title }] : [])]}
      className={enterRow(0)}
      nav={
        <nav aria-label="Main" className="flex items-center gap-4">
          <CornerTip tip="Everything the registry ships">
            <Link href="/#components" className={cornerLink}>
              Components
            </Link>
          </CornerTip>
        </nav>
      }
    />
  );
}
