"use client";

import { useEffect } from "react";
import {
  X,
  Scale,
  Layers,
  Globe,
  Award,
  Sparkles,
  Eye,
  ChevronLeft,
  ChevronRight,
  Tag,
} from "lucide-react";
import type { Product } from "@/types/product";

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onPrev?: () => void;
  onNext?: () => void;
  hasPrev?: boolean;
  hasNext?: boolean;
}

export default function ProductDetailModal({
  product,
  onClose,
  onPrev,
  onNext,
  hasPrev,
  hasNext,
}: ProductDetailModalProps) {
  useEffect(() => {
    if (!product) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft" && hasPrev && onPrev) onPrev();
      if (e.key === "ArrowRight" && hasNext && onNext) onNext();
    };

    document.addEventListener("keydown", handleKeyDown);
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = originalOverflow;
    };
  }, [product, onClose, onPrev, onNext, hasPrev, hasNext]);

  if (!product) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-sm sm:p-6"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-product-title"
    >
      <div
        className="animate-modal-pop relative flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border-2 border-[#ff6b1a] bg-[#0f0f12] text-white shadow-[0_24px_80px_rgba(0,0,0,0.75)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Orange & Black Header Bar */}
        <div className="flex items-center justify-between border-b border-white/10 bg-[#ff6b1a] px-4 py-3 text-[#0f0f12] sm:px-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-md bg-[#0f0f12] px-2.5 py-1 text-xs font-bold tracking-wider text-[#ff6b1a]">
              {product.code}
            </span>
            <span className="rounded-md bg-black/15 px-2.5 py-1 text-xs font-bold text-[#0f0f12]">
              {product.category}
            </span>
            {product.featured && (
              <span className="inline-flex items-center gap-1 rounded-md bg-white px-2.5 py-1 text-xs font-bold text-[#0f0f12]">
                <Sparkles className="h-3.5 w-3.5 text-[#ff6b1a]" />
                แนะนำ
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            {onPrev && (
              <button
                type="button"
                onClick={onPrev}
                disabled={!hasPrev}
                aria-label="สินค้าก่อนหน้า"
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0f0f12] text-white transition hover:bg-black/80 disabled:cursor-not-allowed disabled:opacity-35"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
            )}
            {onNext && (
              <button
                type="button"
                onClick={onNext}
                disabled={!hasNext}
                aria-label="สินค้าถัดไป"
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0f0f12] text-white transition hover:bg-black/80 disabled:cursor-not-allowed disabled:opacity-35"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="ปิดหน้าต่างรายละเอียด"
              className="ml-1 flex h-8 w-8 items-center justify-center rounded-lg bg-[#0f0f12] text-white transition hover:bg-white hover:text-[#0f0f12]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="grid flex-1 grid-cols-1 overflow-y-auto md:grid-cols-12">
          {/* Left Visual Column */}
          <div className="relative flex flex-col justify-between border-b border-white/10 bg-[#16161b] p-5 md:col-span-5 md:border-r md:border-b-0">
            <div className="relative aspect-square w-full overflow-hidden rounded-xl border border-[#ff6b1a]/40 bg-[#0f0f12]">
              <img
                src={product.imageUrl}
                alt={product.name}
                className="h-full w-full object-cover"
              />
              <div className="absolute bottom-3 left-3 rounded-lg bg-[#0f0f12]/90 px-3 py-1.5 text-xs font-bold text-[#ff6b1a] ring-1 ring-[#ff6b1a]/50">
                {product.grade}
              </div>
            </div>

            {/* Quick Spec Grid */}
            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <div className="rounded-xl bg-[#0f0f12] p-3 ring-1 ring-white/10">
                <div className="flex items-center gap-1.5 text-[11px] font-medium text-white/60">
                  <Scale className="h-3.5 w-3.5 text-[#ff6b1a]" />
                  น้ำหนักกระสอบ
                </div>
                <p className="mt-1 text-base font-bold text-white">
                  {product.weightKg} กก.
                </p>
              </div>
              <div className="rounded-xl bg-[#0f0f12] p-3 ring-1 ring-white/10">
                <div className="flex items-center gap-1.5 text-[11px] font-medium text-white/60">
                  <Layers className="h-3.5 w-3.5 text-[#ff6b1a]" />
                  จำนวนโดยประมาณ
                </div>
                <p className="mt-1 text-base font-bold text-white">
                  {product.approxPieces}
                </p>
              </div>
              <div className="rounded-xl bg-[#0f0f12] p-3 ring-1 ring-white/10">
                <div className="flex items-center gap-1.5 text-[11px] font-medium text-white/60">
                  <Globe className="h-3.5 w-3.5 text-[#ff6b1a]" />
                  แหล่งนำเข้า
                </div>
                <p className="mt-1 text-sm font-bold text-white">
                  {product.origin}
                </p>
              </div>
              <div className="rounded-xl bg-[#0f0f12] p-3 ring-1 ring-white/10">
                <div className="flex items-center gap-1.5 text-[11px] font-medium text-white/60">
                  <Award className="h-3.5 w-3.5 text-[#ff6b1a]" />
                  ระดับคัดผ้า
                </div>
                <p className="mt-1 text-sm font-bold text-[#ff6b1a]">
                  {product.grade}
                </p>
              </div>
            </div>
          </div>

          {/* Right Details Column */}
          <div className="flex flex-col justify-between p-5 sm:p-7 md:col-span-7">
            <div>
              <h2
                id="modal-product-title"
                className="text-2xl leading-snug font-extrabold text-white sm:text-3xl"
              >
                {product.name}
              </h2>

              {/* Reference Price Display Box (Orange Dominant) */}
              <div className="mt-4 flex items-center justify-between rounded-xl bg-[#ff6b1a] px-4 py-3 text-[#0f0f12]">
                <div className="flex items-center gap-2">
                  <Tag className="h-4 w-4 shrink-0" />
                  <span className="text-xs font-bold uppercase tracking-wide">
                    ข้อมูลอ้างอิงสินค้า
                  </span>
                </div>
                <span className="text-right text-sm font-extrabold sm:text-base">
                  {product.priceDisplay}
                </span>
              </div>

              {/* Short Summary */}
              <p className="mt-4 text-sm font-medium leading-relaxed text-[#ff853d]">
                {product.shortDesc}
              </p>

              {/* Full Detailed Description */}
              <div className="mt-4 rounded-xl border border-white/10 bg-[#16161b] p-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-white/60">
                  รายละเอียดกระสอบสินค้า
                </h3>
                <p className="mt-2 whitespace-pre-line text-sm leading-7 text-white/90">
                  {product.fullDesc}
                </p>
              </div>

              {/* Highlights */}
              {product.highlights.length > 0 && (
                <div className="mt-5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-white/60">
                    จุดเด่นภายในกระสอบ
                  </h3>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {product.highlights.map((tag, idx) => (
                      <span
                        key={`${tag}-${idx}`}
                        className="rounded-lg border border-[#ff6b1a]/40 bg-[#ff6b1a]/15 px-3 py-1.5 text-xs font-semibold text-white"
                      >
                        # {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Display-Only Notice Footer (No Cart / No Purchase Function) */}
            <div className="mt-6 flex flex-col gap-3 border-t border-white/10 pt-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="inline-flex items-center gap-2 rounded-lg bg-white/5 px-3 py-2 text-xs text-white/75">
                <Eye className="h-4 w-4 shrink-0 text-[#ff6b1a]" />
                <span>
                  โหมดแสดงรายละเอียดสินค้าเท่านั้น (ไม่มีระบบสั่งซื้อหรือชำระเงิน)
                </span>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-[#0f0f12] transition hover:bg-[#ff6b1a] hover:text-[#0f0f12]"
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
