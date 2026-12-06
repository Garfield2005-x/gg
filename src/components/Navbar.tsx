"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function Navbar() {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith("/admin");
  const isContact = pathname.startsWith("/contact");
  const isHome = !isAdmin && !isContact;

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#111111] text-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link href="/" className="group flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/logo.png"
            alt="LOOPERMAN VINTAGE CLOTHING CO.,LTD"
            className="h-11 w-auto shrink-0 object-contain transition-transform duration-200 group-hover:scale-105"
          />
          <div className="leading-none">
            <span className="font-flames block text-xl tracking-wider text-white sm:text-2xl">
              LOOPERMAN
            </span>
            <span className="mt-0.5 block text-[11px] font-medium tracking-wide text-white/60">
              VINTAGE CLOTHING CO.,LTD
            </span>
          </div>
        </Link>

        <nav className="flex items-center gap-4 text-sm font-medium sm:gap-6">
          <Link
            href="/"
            className={`border-b-2 py-1 transition-colors ${
              isHome
                ? "border-[#EE5A0B] text-[#EE5A0B]"
                : "border-transparent text-white/75 hover:text-white"
            }`}
          >
            แค็ตตาล็อก
          </Link>

          <Link
            href="/contact"
            className={`border-b-2 py-1 transition-colors ${
              isContact
                ? "border-[#EE5A0B] text-[#EE5A0B]"
                : "border-transparent text-white/75 hover:text-white"
            }`}
          >
            ติดต่อเรา
          </Link>

          <Link
            href="/admin"
            className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              isAdmin
                ? "bg-[#EE5A0B] text-[#111111]"
                : "border border-white/20 text-white/90 hover:border-[#EE5A0B] hover:text-[#EE5A0B]"
            }`}
          >
            หลังบ้าน
          </Link>
        </nav>
      </div>
    </header>
  );
}
