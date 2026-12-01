"use client";

import { useRouter } from "next/navigation";
import type { AnchorHTMLAttributes, MouseEvent } from "react";

/** how long the current page takes to fade out before the next one comes in */
const LEAVE_MS = 240;

/**
 * A link to another page of the site that doesn't reload it: the current page fades out, then the
 * next one renders in place over the same sky. The next page is fetched as soon as the pointer or
 * focus arrives. Modified clicks (new tab, etc.) behave as normal links.
 */
export default function PageLink({ href, onClick, onMouseEnter, onFocus, onTouchStart, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  const router = useRouter();
  const prefetch = () => router.prefetch(href);
  return (
    <a
      href={href}
      {...rest}
      onMouseEnter={(ev) => {
        prefetch();
        onMouseEnter?.(ev);
      }}
      onFocus={(ev) => {
        prefetch();
        onFocus?.(ev);
      }}
      onTouchStart={(ev) => {
        prefetch();
        onTouchStart?.(ev);
      }}
      onClick={(ev: MouseEvent<HTMLAnchorElement>) => {
        onClick?.(ev);
        if (ev.defaultPrevented || ev.button !== 0 || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
        ev.preventDefault();
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
          router.push(href, { scroll: false });
          return;
        }
        document.documentElement.dataset.leaving = "";
        window.setTimeout(() => router.push(href, { scroll: false }), LEAVE_MS);
        // never leave a page hidden if the navigation doesn't happen
        window.setTimeout(() => delete document.documentElement.dataset.leaving, 2000);
      }}
    />
  );
}
