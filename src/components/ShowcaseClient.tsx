"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search, ArrowUpRight } from "lucide-react";
import type { Product } from "@/types/product";
import { ProductModal } from "./ProductModal";

interface ShowcaseClientProps {
  initialProducts: Product[];
}

export function ShowcaseClient({ initialProducts }: ShowcaseClientProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("ทั้งหมด");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);

  const categories = useMemo(() => {
    const unique = Array.from(
      new Set(initialProducts.map((p) => p.category).filter(Boolean))
    );
    return ["ทั้งหมด", ...unique];
  }, [initialProducts]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return initialProducts.filter((product) => {
      const matchCat =
        selectedCategory === "ทั้งหมด" ||
        product.category === selectedCategory;
      if (!matchCat) return false;
      if (!q) return true;
      return (
        product.name.toLowerCase().includes(q) ||
        product.code.toLowerCase().includes(q) ||
        product.category.toLowerCase().includes(q) ||
        product.origin.toLowerCase().includes(q) ||
        product.grade.toLowerCase().includes(q) ||
        product.shortDesc.toLowerCase().includes(q)
      );
    });
  }, [initialProducts, selectedCategory, searchQuery]);

  return (
    <div className="min-h-screen">
      {/* EDITORIAL WAREHOUSE MASTHEAD */}
      <section className="mx-auto max-w-6xl px-4 pb-8 pt-10 sm:px-6 sm:pt-14">
        <div className="flex flex-col justify-between gap-8 border-b border-[#111111]/25 pb-8 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="font-flames text-sm tracking-widest text-[#111111]/80 uppercase">
              LOOPERMAN BALE ARCHIVE · SHOWCASE ONLY
            </p>
            <h1 className="mt-3 text-4xl font-extrabold leading-[1.15] tracking-tight text-[#111111] sm:text-5xl">
              เสื้อผ้ากระสอบนำเข้า
              <br />
              เช็กสเปคและรายละเอียดรายลูก
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-[#111111]/85 sm:text-base">
              รวมรายการกระสอบคัดเกรดจากโกดัง USA, ญี่ปุ่น และเกาหลี
              กดที่รายการด้านล่างเพื่อเปิดดูหน้าต่างรายละเอียด น้ำหนัก จำนวนตัว
              และแนวผ้าในกระสอบ (หน้าเว็บแสดงข้อมูลเพื่อรับชมเท่านั้น
              ไม่มีระบบซื้อขายออนไลน์)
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
              <div className="font-bold text-[#EE5A0B]">
                มีให้ชม {initialProducts.length} รายการ
              </div>
              <div className="text-white/75">อัปเดตตรงจากหลังบ้านโกดัง</div>
            </div>
          </div>
        </div>

        {/* CLEAN CATEGORY TABS & SEARCH ON ORANGE CANVAS */}
        <div className="mt-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap items-center gap-1.5">
            {categories.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? "bg-[#111111] text-white"
                      : "bg-[#111111]/10 text-[#111111] hover:bg-[#111111]/20"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <div className="relative w-full md:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/55" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ค้นหาชื่อ, รหัสกระสอบ, เกรด..."
              className="w-full rounded-md bg-[#111111] py-2 pl-9 pr-3 text-xs text-white placeholder:text-white/45 focus:outline-none focus:ring-2 focus:ring-[#111111]"
            />
          </div>
        </div>
      </section>

      {/* CATALOG GRID */}
      <main className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
        {filteredProducts.length === 0 ? (
          <div className="rounded-lg bg-[#111111] px-6 py-16 text-center text-white">
            <p className="text-base font-semibold">
              ไม่พบรายการกระสอบที่ตรงกับคำค้นหา
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory("ทั้งหมด");
                setSearchQuery("");
              }}
              className="mt-4 rounded-md bg-[#EE5A0B] px-4 py-2 text-xs font-bold text-[#111111] hover:bg-[#ff772e]"
            >
              ดูสินค้าทั้งหมด
            </button>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredProducts.map((product) => (
              <article
                key={product.id}
                onClick={() => setActiveProduct(product)}
                className="group flex cursor-pointer flex-col overflow-hidden rounded-lg bg-[#111111] text-white transition-transform duration-200 hover:-translate-y-1"
              >
                {/* Clean Image Frame */}
                <div className="relative aspect-[4/3] overflow-hidden bg-[#181818]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={product.imageUrl}
                    alt={product.name}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                  {product.featured && (
                    <span className="absolute left-3 top-3 rounded bg-[#EE5A0B] px-2 py-0.5 text-[11px] font-bold text-[#111111]">
                      ตัวท็อปแนะนำ
                    </span>
                  )}
                </div>

                {/* Editorial Card Body */}
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex items-center justify-between gap-2 text-[11px] font-medium">
                      <span className="text-[#EE5A0B]">
                        {product.category} · {product.origin}
                      </span>
                      <span className="font-mono text-white/50">
                        {product.code}
                      </span>
                    </div>

                    <h2 className="mt-2 line-clamp-2 text-lg font-bold leading-snug text-white group-hover:text-[#EE5A0B] transition-colors">
                      {product.name}
                    </h2>

                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-white/65">
                      {product.shortDesc}
                    </p>
                  </div>

                  <div className="mt-5 border-t border-white/10 pt-3.5">
                    <div className="flex items-center justify-between text-xs text-white/80">
                      <span>
                        {product.weightKg} กก. · {product.approxPieces}
                      </span>
                      <span className="font-semibold text-[#EE5A0B]">
                        {product.grade}
                      </span>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <span className="truncate text-xs font-semibold text-white">
                        {product.priceDisplay}
                      </span>
                      <span className="ml-2 inline-flex shrink-0 items-center gap-1 text-xs font-bold text-[#EE5A0B] transition-transform group-hover:translate-x-0.5">
                        เปิดดู
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>

      {/* CLEAN FOOTER */}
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

          <div className="flex flex-wrap items-center gap-5 text-xs">
            <Link
              href="/contact"
              className="font-semibold text-[#EE5A0B] hover:underline"
            >
              ช่องทางติดต่อ (IG / FB / LINE / เบอร์ / เว็บ)
            </Link>
            <Link
              href="/admin"
              className="font-semibold text-white/70 underline decoration-white/25 underline-offset-4 hover:text-[#EE5A0B] hover:decoration-[#EE5A0B]"
            >
              จัดการสินค้าหลังบ้าน (Admin)
            </Link>
          </div>
        </div>
      </footer>

      {/* POPUP MODAL */}
      <ProductModal
        product={activeProduct}
        onClose={() => setActiveProduct(null)}
      />
    </div>
  );
}
