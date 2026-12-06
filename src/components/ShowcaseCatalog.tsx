"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Search,
  Package,
  Scale,
  Layers,
  Sparkles,
  SlidersHorizontal,
  ArrowUpRight,
  Eye,
  ShieldCheck,
  X,
} from "lucide-react";
import type { Product } from "@/types/product";
import ProductDetailModal from "@/components/ProductDetailModal";

interface ShowcaseCatalogProps {
  initialProducts: Product[];
}

export default function ShowcaseCatalog({
  initialProducts,
}: ShowcaseCatalogProps) {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("ทั้งหมด");
  const [selectedGrade, setSelectedGrade] = useState("ทุกเกรด");
  const [activeProductId, setActiveProductId] = useState<string | null>(null);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(initialProducts.map((p) => p.category)));
    return ["ทั้งหมด", ...unique];
  }, [initialProducts]);

  const grades = useMemo(() => {
    const unique = Array.from(new Set(initialProducts.map((p) => p.grade)));
    return ["ทุกเกรด", ...unique];
  }, [initialProducts]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return initialProducts.filter((item) => {
      const matchCat =
        selectedCategory === "ทั้งหมด" || item.category === selectedCategory;
      const matchGrade =
        selectedGrade === "ทุกเกรด" || item.grade === selectedGrade;
      const matchQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.code.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.origin.toLowerCase().includes(q) ||
        item.shortDesc.toLowerCase().includes(q);
      return matchCat && matchGrade && matchQuery;
    });
  }, [initialProducts, search, selectedCategory, selectedGrade]);

  const activeIndex = useMemo(
    () => filteredProducts.findIndex((p) => p.id === activeProductId),
    [filteredProducts, activeProductId]
  );

  const activeProduct =
    activeIndex >= 0 ? filteredProducts[activeIndex] : null;

  const totalWeight = useMemo(
    () => initialProducts.reduce((sum, p) => sum + p.weightKg, 0),
    [initialProducts]
  );

  return (
    <div className="orange-grid-surface min-h-screen text-[#0f0f12]">
      {/* Top Header Bar (Black secondary block with Orange & White accents) */}
      <header className="sticky top-0 z-40 border-b-2 border-[#0f0f12] bg-[#0f0f12] text-white shadow-lg">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#ff6b1a] text-[#0f0f12] shadow-sm">
              <Package className="h-5 w-5 stroke-[2.4]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-lg font-extrabold tracking-tight text-white">
                  BALE<span className="text-[#ff6b1a]">HAUS</span>
                </span>
                <span className="hidden rounded bg-[#ff6b1a] px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#0f0f12] sm:inline-block">
                  SHOWCASE
                </span>
              </div>
              <p className="text-[11px] text-white/65">
                แค็ตตาล็อกเสื้อผ้ากระสอบนำเข้า • แสดงสินค้าอย่างเดียว
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <span className="hidden items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-white/90 md:inline-flex">
              <Eye className="h-3.5 w-3.5 text-[#ff6b1a]" />
              โชว์สินค้าเท่านั้น (ไม่มีระบบซื้อขาย)
            </span>
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#ff6b1a] px-3.5 py-2 text-xs font-extrabold text-[#0f0f12] transition hover:bg-white sm:px-4 sm:text-sm"
            >
              <ShieldCheck className="h-4 w-4" />
              หลังบ้านแอดมิน
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Banner (Dominant Orange Canvas + Bold Black Typography + Minimal White Accents) */}
      <section className="mx-auto max-w-7xl px-4 pt-8 pb-6 sm:px-6 sm:pt-12 lg:px-8">
        <div className="rounded-3xl border-2 border-[#0f0f12] bg-[#ff6b1a] p-6 shadow-[8px_8px_0px_#0f0f12] sm:p-10">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <div className="inline-flex items-center gap-2 rounded-full bg-[#0f0f12] px-3.5 py-1.5 text-xs font-bold text-[#ff6b1a]">
                <Sparkles className="h-3.5 w-3.5 text-white" />
                <span>IMPORTED VINTAGE &amp; WHOLESALE BALE CATALOG</span>
              </div>

              <h1 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight text-[#0f0f12] sm:text-5xl">
                คลังสินค้า
                <span className="mx-2 inline-block rounded-xl bg-[#0f0f12] px-3 py-0.5 text-white">
                  เสื้อผ้ากระสอบ
                </span>
                คัดหัวผ้าเกรดคุณภาพ
              </h1>

              <p className="mt-4 max-w-2xl text-sm font-medium leading-relaxed text-[#0f0f12]/90 sm:text-base">
                เปิดหน้าต่างชมรายการกระสอบเสื้อผ้ามือสองนำเข้าจาก USA, ญี่ปุ่น และเกาหลี
                คลิกที่การ์ดสินค้าเพื่อเปิด{" "}
                <span className="font-extrabold underline decoration-2 underline-offset-4">
                  หน้าต่างป๊อปอัปดูรายละเอียดฉบับเต็ม
                </span>{" "}
                น้ำหนัก จำนวนตัว และจุดเด่นแต่ละกระสอบได้ทันที
              </p>
            </div>

            {/* Black Stat Cards with Orange/White Accents */}
            <div className="grid grid-cols-2 gap-3 lg:col-span-4">
              <div className="rounded-2xl bg-[#0f0f12] p-4 text-white">
                <p className="text-xs font-medium text-white/60">
                  รายการกระสอบที่โชว์
                </p>
                <p className="mt-1 text-3xl font-extrabold text-[#ff6b1a]">
                  {initialProducts.length}
                  <span className="ml-1 text-sm font-bold text-white">รุ่น</span>
                </p>
              </div>
              <div className="rounded-2xl bg-[#0f0f12] p-4 text-white">
                <p className="text-xs font-medium text-white/60">
                  หมวดหมู่ทั้งหมด
                </p>
                <p className="mt-1 text-3xl font-extrabold text-white">
                  {Math.max(categories.length - 1, 0)}
                  <span className="ml-1 text-sm font-bold text-[#ff6b1a]">
                    หมวด
                  </span>
                </p>
              </div>
              <div className="col-span-2 flex items-center justify-between rounded-2xl bg-[#0f0f12] px-4 py-3.5 text-white">
                <div>
                  <p className="text-[11px] font-medium text-white/60">
                    น้ำหนักรวมในแค็ตตาล็อก
                  </p>
                  <p className="text-lg font-extrabold text-white">
                    {totalWeight.toLocaleString()}{" "}
                    <span className="text-[#ff6b1a]">กิโลกรัม</span>
                  </p>
                </div>
                <span className="rounded-lg bg-white px-2.5 py-1 text-xs font-extrabold text-[#0f0f12]">
                  คลิกดูรายละเอียดได้
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Search & Filter Strip */}
      <section className="mx-auto max-w-7xl px-4 pb-6 sm:px-6 lg:px-8">
        <div className="rounded-2xl border-2 border-[#0f0f12] bg-[#0f0f12] p-4 text-white shadow-[6px_6px_0px_rgba(15,15,18,0.28)] sm:p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            {/* Search Box */}
            <div className="relative flex-1 lg:max-w-md">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#ff6b1a]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="ค้นหาชื่อกระสอบ, รหัสสินค้า (เช่น BH-US01), แหล่งนำเข้า..."
                className="w-full rounded-xl border border-white/15 bg-[#1a1a1f] py-2.5 pr-9 pl-10 text-sm text-white placeholder:text-white/45 focus:border-[#ff6b1a] focus:outline-none"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="ล้างคำค้นหา"
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-1 text-white/60 hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {/* Grade Selector */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-white/65">
                <SlidersHorizontal className="h-3.5 w-3.5 text-[#ff6b1a]" />
                ระดับเกรด:
              </span>
              {grades.map((grade) => {
                const active = selectedGrade === grade;
                return (
                  <button
                    key={grade}
                    type="button"
                    onClick={() => setSelectedGrade(grade)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                      active
                        ? "bg-[#ff6b1a] text-[#0f0f12]"
                        : "bg-white/10 text-white hover:bg-white/20"
                    }`}
                  >
                    {grade}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Category Pills */}
          <div className="mt-4 flex flex-wrap gap-2 border-t border-white/10 pt-3.5">
            {categories.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                    active
                      ? "bg-white text-[#0f0f12]"
                      : "border border-white/15 bg-[#1a1a1f] text-white/85 hover:border-[#ff6b1a] hover:text-[#ff6b1a]"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Product Showcase Grid ("หน้าต่างสินค้า") */}
      <main className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-xl font-extrabold text-[#0f0f12] sm:text-2xl">
            หน้าต่างสินค้ากระสอบ{" "}
            <span className="ml-1.5 rounded-lg bg-[#0f0f12] px-2.5 py-0.5 text-sm font-bold text-[#ff6b1a]">
              {filteredProducts.length} รายการ
            </span>
          </h2>
          <span className="hidden text-xs font-bold text-[#0f0f12]/80 sm:inline">
            คลิกที่สินค้าเพื่อเปิดหน้าต่างป๊อปอัปดูรายละเอียด
          </span>
        </div>

        {filteredProducts.length === 0 ? (
          <div className="rounded-3xl border-2 border-[#0f0f12] bg-[#0f0f12] px-6 py-16 text-center text-white shadow-[8px_8px_0px_rgba(15,15,18,0.28)]">
            <Package className="mx-auto h-12 w-12 text-[#ff6b1a]" />
            <h3 className="mt-4 text-xl font-bold">
              ไม่พบกระสอบสินค้าที่ตรงกับตัวกรอง
            </h3>
            <p className="mt-2 text-sm text-white/65">
              ลองล้างคำค้นหาหรือเลือกดูหมวดหมู่ทั้งหมดใหม่อีกครั้ง
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setSelectedCategory("ทั้งหมด");
                setSelectedGrade("ทุกเกรด");
              }}
              className="mt-5 rounded-xl bg-[#ff6b1a] px-5 py-2.5 text-sm font-extrabold text-[#0f0f12] transition hover:bg-white"
            >
              แสดงสินค้าทั้งหมด
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredProducts.map((product) => (
              <article
                key={product.id}
                onClick={() => setActiveProductId(product.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setActiveProductId(product.id);
                  }
                }}
                tabIndex={0}
                role="button"
                aria-label={`เปิดดูรายละเอียด ${product.name}`}
                className="group flex cursor-pointer flex-col overflow-hidden rounded-2xl border-2 border-[#0f0f12] bg-[#0f0f12] text-white shadow-[7px_7px_0px_rgba(15,15,18,0.85)] transition duration-200 hover:-translate-y-1 hover:shadow-[10px_12px_0px_#0f0f12] focus:outline-none focus:ring-4 focus:ring-white"
              >
                {/* Product Window Image Area */}
                <div className="relative aspect-[4/3] w-full overflow-hidden border-b-2 border-[#ff6b1a]/40 bg-[#18181c]">
                  <img
                    src={product.imageUrl}
                    alt={product.name}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />

                  {/* Top Badges */}
                  <div className="absolute top-3 right-3 left-3 flex items-start justify-between gap-2">
                    <span className="rounded-lg bg-[#0f0f12]/90 px-2.5 py-1 font-mono text-xs font-bold text-[#ff6b1a] ring-1 ring-[#ff6b1a]/50">
                      {product.code}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {product.featured && (
                        <span className="inline-flex items-center gap-1 rounded-lg bg-[#ff6b1a] px-2.5 py-1 text-[11px] font-extrabold text-[#0f0f12]">
                          <Sparkles className="h-3 w-3" />
                          แนะนำ
                        </span>
                      )}
                      <span className="rounded-lg bg-white px-2.5 py-1 text-[11px] font-extrabold text-[#0f0f12]">
                        {product.grade}
                      </span>
                    </div>
                  </div>

                  {/* Bottom Orange Category Strip */}
                  <div className="absolute bottom-3 left-3 rounded-lg bg-[#ff6b1a] px-3 py-1 text-xs font-extrabold text-[#0f0f12] shadow">
                    {product.category}
                  </div>
                </div>

                {/* Card Body */}
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <h3 className="line-clamp-2 text-lg font-extrabold leading-snug text-white transition group-hover:text-[#ff6b1a]">
                      {product.name}
                    </h3>
                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-white/70">
                      {product.shortDesc}
                    </p>

                    {/* Specs Row */}
                    <div className="mt-4 grid grid-cols-2 gap-2">
                      <div className="flex items-center gap-2 rounded-xl bg-[#1a1a1f] px-3 py-2 text-xs">
                        <Scale className="h-3.5 w-3.5 shrink-0 text-[#ff6b1a]" />
                        <span className="font-bold text-white">
                          {product.weightKg} กก.
                        </span>
                      </div>
                      <div className="flex items-center gap-2 rounded-xl bg-[#1a1a1f] px-3 py-2 text-xs">
                        <Layers className="h-3.5 w-3.5 shrink-0 text-[#ff6b1a]" />
                        <span className="truncate font-bold text-white">
                          {product.approxPieces}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Bottom CTA Bar (Strictly View Details Popup - No Cart/Buy) */}
                  <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-3.5">
                    <span className="truncate pr-2 text-xs font-bold text-[#ff853d]">
                      {product.priceDisplay}
                    </span>
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-[#ff6b1a] px-3.5 py-2 text-xs font-extrabold text-[#0f0f12] transition group-hover:bg-white">
                      ดูรายละเอียด
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t-2 border-[#0f0f12] bg-[#0f0f12] text-white">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-6 text-xs text-white/70 sm:flex-row sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <span className="font-mono font-extrabold text-white">
              BALE<span className="text-[#ff6b1a]">HAUS</span>
            </span>
            <span>•</span>
            <span>หน้าเว็บโชว์แค็ตตาล็อกเสื้อผ้ากระสอบ (ไม่มีฟังก์ชันซื้อขาย)</span>
          </div>
          <Link
            href="/admin"
            className="font-bold text-[#ff6b1a] underline-offset-4 hover:text-white hover:underline"
          >
            เข้าสู่ระบบจัดการสินค้าแอดมิน →
          </Link>
        </div>
      </footer>

      {/* Detail Popup Modal */}
      <ProductDetailModal
        product={activeProduct}
        onClose={() => setActiveProductId(null)}
        hasPrev={activeIndex > 0}
        hasNext={activeIndex >= 0 && activeIndex < filteredProducts.length - 1}
        onPrev={() => {
          if (activeIndex > 0) {
            setActiveProductId(filteredProducts[activeIndex - 1].id);
          }
        }}
        onNext={() => {
          if (activeIndex >= 0 && activeIndex < filteredProducts.length - 1) {
            setActiveProductId(filteredProducts[activeIndex + 1].id);
          }
        }}
      />
    </div>
  );
}
