"use client";

import { useEffect, useState } from "react";
import { EMAIL_PARTS } from "@/data/site";

/**
 * "Email me": opens the visitor's mail app. The address is put together only in the browser, so
 * it is never in the page's HTML for spam crawlers to collect.
 */
export default function EmailBlock() {
  const [href, setHref] = useState<string | undefined>(undefined);
  useEffect(() => setHref(`mailto:${EMAIL_PARTS.join("@")}`), []);

  return (
    <div className="mt-10">
      <a
        href={href}
        className="group t-button inline-flex min-h-12 items-center rounded-pill bg-white px-7 text-night-800 transition-shadow duration-300 ease-enter hover:shadow-[inset_0_0_0_1px_#fff]"
      >
        Email me
        <span aria-hidden="true" className="ml-1.5 inline-block [font-family:Outfit,sans-serif] transition-transform duration-300 ease-enter group-hover:translate-x-[5px]">→</span>
      </a>
    </div>
  );
}
