"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Instagram,
  Facebook,
  MessageCircle,
  Phone,
  Globe,
  ArrowUpRight,
  Copy,
  Check,
  Clock,
  MapPin,
} from "lucide-react";
import type { ContactInfo } from "@/types/contact";

interface ContactClientProps {
  contact: ContactInfo;
}

export function ContactClient({ contact }: ContactClientProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  async function handleCopy(key: string, value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev));
      }, 1800);
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
  }

  const channels = [
    {
      key: "instagram",
      platform: "Instagram",
      value: contact.instagramLabel,
      href: contact.instagramUrl,
      hint: "ดูรีวิวเปิดกระสอบและรูปผ้าเข้าใหม่",
      icon: Instagram,
      copyValue: contact.instagramLabel,
      external: true,
    },
    {
      key: "facebook",
      platform: "Facebook",
      value: contact.facebookLabel,
      href: contact.facebookUrl,
      hint: "อัปเดตไลฟ์สดและตารางรอบตู้เข้าโกดัง",
      icon: Facebook,
      copyValue: contact.facebookLabel,
      external: true,
    },
    {
      key: "line",
      platform: "LINE",
      value: contact.lineLabel,
      href: contact.lineUrl,
      hint: "ทักสอบถามรายละเอียดกระสอบหรือนัดดูหน้างาน",
      icon: MessageCircle,
      copyValue: contact.lineLabel,
      external: true,
    },
    {
      key: "phone",
      platform: "เบอร์โทรศัพท์",
      value: contact.phoneLabel,
      href: `tel:${contact.phoneHref || contact.phoneLabel}`,
      hint: "โทรติดต่อสอบถามโดยตรงกับทีมโกดัง",
      icon: Phone,
      copyValue: contact.phoneLabel,
      external: false,
    },
    {
      key: "website",
      platform: "เว็บไซต์",
      value: contact.websiteLabel,
      href: contact.websiteUrl,
      hint: "ลิงก์หน้าหลักและแค็ตตาล็อกออนไลน์",
      icon: Globe,
      copyValue: contact.websiteUrl,
      external: true,
    },
  ];

  return (
    <div className="min-h-screen">
      {/* MASTHEAD */}
      <section className="mx-auto max-w-6xl px-4 pb-8 pt-10 sm:px-6 sm:pt-14">
        <div className="flex flex-col justify-between gap-8 border-b border-[#111111]/25 pb-8 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="font-flames text-sm tracking-widest text-[#111111]/80 uppercase">
              LOOPERMAN CONTACT CHANNELS
            </p>
            <h1 className="mt-3 text-4xl font-extrabold leading-[1.15] tracking-tight text-[#111111] sm:text-5xl">
              ช่องทางติดต่อโกดัง
              <br />
              สอบถามเพิ่มเติมได้ทุกช่องทาง
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-[#111111]/85 sm:text-base">
              หน้าเว็บไซต์นี้ใช้สำหรับรับชมแค็ตตาล็อกกระสอบอย่างเดียว
              หากสนใจนัดดูหน้ากระสอบจริงหรือสอบถามรอบสินค้าเข้าใหม่
              สามารถติดต่อผ่านช่องทางด้านล่างได้เลยครับ
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-4 self-start rounded-lg bg-[#111111] px-4 py-3 text-white md:self-end">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/logo.png"
              alt="LOOPERMAN VINTAGE CLOTHING"
              className="h-14 w-auto object-contain"
            />
            <div className="border-l border-white/15 pl-4 text-xs leading-relaxed">
              <div className="flex items-center gap-1.5 font-bold text-[#EE5A0B]">
                <Clock className="h-3.5 w-3.5" />
                <span>เวลาทำการ</span>
              </div>
              <div className="mt-0.5 text-white/85">{contact.openHours}</div>
            </div>
          </div>
        </div>
      </section>

      {/* 5 CONTACT CHANNELS LIST */}
      <main className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
        <div className="grid gap-4 md:grid-cols-2">
          {channels.map((item) => {
            const Icon = item.icon;
            const isCopied = copiedKey === item.key;

            return (
              <div
                key={item.key}
                className="flex flex-col justify-between rounded-lg bg-[#111111] p-5 text-white transition-transform duration-200 hover:-translate-y-0.5 sm:p-6"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3.5">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-[#EE5A0B] text-[#111111]">
                      <Icon className="h-5 w-5 stroke-[2.2]" />
                    </div>
                    <div>
                      <span className="text-xs font-bold tracking-wide text-[#EE5A0B] uppercase">
                        {item.platform}
                      </span>
                      <h2 className="mt-1 break-all text-lg font-bold text-white sm:text-xl">
                        {item.value}
                      </h2>
                      <p className="mt-1 text-xs text-white/65">{item.hint}</p>
                    </div>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between gap-3 border-t border-white/10 pt-3.5">
                  <button
                    type="button"
                    onClick={() => handleCopy(item.key, item.copyValue)}
                    className="inline-flex items-center gap-1.5 rounded px-2.5 py-1.5 text-xs font-medium text-white/75 transition-colors hover:bg-white/10 hover:text-white"
                  >
                    {isCopied ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#EE5A0B]" />
                        <span className="text-[#EE5A0B]">คัดลอกแล้ว</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>คัดลอก</span>
                      </>
                    )}
                  </button>

                  {item.href ? (
                    <a
                      href={item.href}
                      target={item.external ? "_blank" : undefined}
                      rel={item.external ? "noopener noreferrer" : undefined}
                      className="inline-flex items-center gap-1 rounded-md bg-[#EE5A0B] px-3.5 py-1.5 text-xs font-bold text-[#111111] transition-colors hover:bg-[#ff772e]"
                    >
                      <span>{item.external ? "เปิดลิงก์" : "โทรออก"}</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  ) : null}
                </div>
              </div>
            );
          })}

          {/* Warehouse Note Block */}
          <div className="flex flex-col justify-between rounded-lg border border-[#111111]/25 bg-[#111111] p-5 text-white sm:p-6">
            <div className="flex items-start gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-[#EE5A0B] bg-transparent text-[#EE5A0B]">
                <MapPin className="h-5 w-5" />
              </div>
              <div>
                <span className="text-xs font-bold tracking-wide text-[#EE5A0B] uppercase">
                  โกดัง & การเข้าชมสินค้า
                </span>
                <h2 className="mt-1 text-lg font-bold text-white">
                  LOOPERMAN VINTAGE CLOTHING CO.,LTD
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-white/75">
                  {contact.addressNote}
                </p>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-3.5 text-xs">
              <span className="text-white/55">
                ดูรายการกระสอบทั้งหมดได้ที่หน้าแรก
              </span>
              <Link
                href="/"
                className="font-bold text-[#EE5A0B] hover:underline"
              >
                กลับหน้าแค็ตตาล็อก →
              </Link>
            </div>
          </div>
        </div>
      </main>

      {/* FOOTER */}
      <footer className="border-t border-white/10 bg-[#111111] text-white">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-4 py-7 sm:flex-row sm:items-center sm:px-6">
          <div className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/logo.png"
              alt="LOOPERMAN"
              className="h-9 w-auto object-contain"
            />
            <div className="text-xs">
              <span className="font-flames tracking-wider text-[#EE5A0B]">
                LOOPERMAN VINTAGE CLOTHING CO.,LTD
              </span>
              <p className="mt-0.5 text-white/60">
                หน้าเว็บแสดงแค็ตตาล็อกเพื่อรับชมสินค้าเท่านั้น
                ไม่มีระบบสั่งซื้อหรือชำระเงิน
              </p>
            </div>
          </div>

          <div className="flex items-center gap-5 text-xs">
            <Link
              href="/"
              className="font-semibold text-white/75 hover:text-[#EE5A0B]"
            >
              หน้าแรกสินค้า
            </Link>
            <Link
              href="/admin"
              className="font-semibold text-white/70 underline decoration-white/25 underline-offset-4 hover:text-[#EE5A0B] hover:decoration-[#EE5A0B]"
            >
              หลังบ้าน (Admin)
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
