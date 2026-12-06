"use client";

import { useEffect } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import type { Product } from "@/types/product";

interface ProductModalProps {
  product: Product | null;
  onClose: () => void;
}

export function ProductModal({ product, onClose }: ProductModalProps) {
  useEffect(() => {
    if (!product) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [product, onClose]);

  if (!product) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-xs sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-lg border border-white/15 bg-[#111111] text-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Accent Bar */}
        <div className="flex items-center justify-between border-b border-white/10 bg-[#EE5A0B] px-5 py-2.5 text-[#111111]">
          <div className="flex items-center gap-3 text-xs font-bold">
            <span className="font-mono tracking-wider">{product.code}</span>
            <span className="opacity-50">/</span>
            <span>{product.category}</span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่างรายละเอียด"
            className="inline-flex h-7 w-7 items-center justify-center rounded bg-[#111111] text-white transition-colors hover:bg-black/80 hover:text-[#EE5A0B]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="grid gap-6 overflow-y-auto p-5 sm:p-7 md:grid-cols-12">
          {/* Left: Product Photo + Display Rate */}
          <div className="space-y-4 md:col-span-5">
            <div className="aspect-square overflow-hidden rounded-md bg-[#181818]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={product.imageUrl}
                alt={product.name}
                className="h-full w-full object-cover"
              />
            </div>

            <div className="border-l-2 border-[#EE5A0B] pl-3.5">
              <div className="text-[11px] font-medium text-white/55">
                เรทหน้าโกดัง (แสดงเพื่อรับชม)
              </div>
              <div className="mt-0.5 text-sm font-bold text-white">
                {product.priceDisplay}
              </div>
            </div>
          </div>

          {/* Right: Clean Spec Sheet */}
          <div className="flex flex-col justify-between space-y-5 md:col-span-7">
            <div className="space-y-5">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-semibold text-[#EE5A0B]">
                    {product.grade}
                  </span>
                  <span className="text-white/30">·</span>
                  <span className="text-white/70">นำเข้าจาก {product.origin}</span>
                  {product.featured && (
                    <>
                      <span className="text-white/30">·</span>
                      <span className="rounded bg-white/10 px-2 py-0.5 text-[11px] font-semibold text-white">
                        รายการแนะนำ
                      </span>
                    </>
                  )}
                </div>

                <h2
                  id="product-modal-title"
                  className="mt-2 text-2xl font-bold leading-snug text-white"
                >
                  {product.name}
                </h2>
              </div>

              {/* Clean Tabular Spec List */}
              <dl className="divide-y divide-white/10 border-y border-white/10 text-sm">
                <div className="flex items-center justify-between py-2.5">
                  <dt className="text-white/55">น้ำหนักสุทธิ</dt>
                  <dd className="font-semibold text-white">
                    {product.weightKg} กิโลกรัม
                  </dd>
                </div>
                <div className="flex items-center justify-between py-2.5">
                  <dt className="text-white/55">จำนวนโดยประมาณ</dt>
                  <dd className="font-semibold text-white">
                    {product.approxPieces}
                  </dd>
                </div>
                <div className="flex items-center justify-between py-2.5">
                  <dt className="text-white/55">เกรดคัดผ้า</dt>
                  <dd className="font-semibold text-[#EE5A0B]">
                    {product.grade}
                  </dd>
                </div>
                <div className="flex items-center justify-between py-2.5">
                  <dt className="text-white/55">ประเทศต้นทาง</dt>
                  <dd className="font-semibold text-white">{product.origin}</dd>
                </div>
              </dl>

              {/* Full Description */}
              <div>
                <h3 className="text-xs font-bold tracking-wide text-[#EE5A0B] uppercase">
                  รายละเอียดภายในกระสอบ
                </h3>
                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-white/80">
                  {product.fullDesc || product.shortDesc}
                </p>
              </div>

              {/* Highlights */}
              {product.highlights.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {product.highlights.map((tag, idx) => (
                    <span
                      key={`${tag}-${idx}`}
                      className="rounded border border-white/15 bg-[#181818] px-2.5 py-1 text-xs text-white/85"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Footer Disclaimer */}
            <div className="flex flex-col justify-between gap-3 border-t border-white/10 pt-4 sm:flex-row sm:items-center">
              <div className="text-xs text-white/55">
                แสดงข้อมูลเพื่อรับชมสินค้าเท่านั้น ·{" "}
                <Link
                  href="/contact"
                  onClick={onClose}
                  className="font-semibold text-[#EE5A0B] hover:underline"
                >
                  ดูช่องทางติดต่อสอบถาม →
                </Link>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="shrink-0 rounded-md bg-[#EE5A0B] px-5 py-2 text-xs font-bold text-[#111111] transition-colors hover:bg-[#ff772e]"
              >
                ปิดหน้าต่าง
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
