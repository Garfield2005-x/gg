"use client";

import { useState, useRef } from "react";
import Link from "next/link";
import {
  LogOut,
  Plus,
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  Sparkles,
  Upload,
  X,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Save,
} from "lucide-react";
import type { Product } from "@/types/product";
import type { ContactInfo } from "@/types/contact";

interface AdminClientProps {
  initialAuthenticated: boolean;
  initialProducts: Product[];
  initialContact: ContactInfo;
  persistentStorage: boolean;
}

interface ProductFormState {
  code: string;
  name: string;
  category: string;
  grade: string;
  origin: string;
  weightKg: string;
  approxPieces: string;
  priceDisplay: string;
  shortDesc: string;
  fullDesc: string;
  highlightsText: string;
  imageUrl: string;
  featured: boolean;
  visible: boolean;
}

const EMPTY_FORM: ProductFormState = {
  code: "",
  name: "",
  category: "เสื้อยืดวินเทจ",
  grade: "เกรด A",
  origin: "USA",
  weightKg: "45",
  approxPieces: "120–150 ตัว",
  priceDisplay: "แสดงข้อมูลสินค้า (สอบถามเรทหน้าโกดัง)",
  shortDesc: "",
  fullDesc: "",
  highlightsText: "คัดหัวผ้า, สภาพพร้อมขึ้นราว",
  imageUrl: "/images/products/vintage-tees-bale.jpg",
  featured: false,
  visible: true,
};

const PRESET_IMAGES = [
  { label: "เสื้อยืดวินเทจ", url: "/images/products/vintage-tees-bale.jpg" },
  { label: "กางเกงยีนส์", url: "/images/products/denim-jeans-bale.jpg" },
  { label: "เชิ้ตแฟลนเนล", url: "/images/products/flannel-shirts-bale.jpg" },
  {
    label: "ฮู้ดดี้ & สเวตเตอร์",
    url: "/images/products/hoodies-sweatshirts-bale.jpg",
  },
  {
    label: "แจ็คเก็ตเวิร์คแวร์",
    url: "/images/products/workwear-jackets-bale.jpg",
  },
  {
    label: "แฟชั่นเกาหลี-ญี่ปุ่น",
    url: "/images/products/kfashion-mix-bale.jpg",
  },
];

function productToForm(p: Product): ProductFormState {
  return {
    code: p.code,
    name: p.name,
    category: p.category,
    grade: p.grade,
    origin: p.origin,
    weightKg: String(p.weightKg),
    approxPieces: p.approxPieces,
    priceDisplay: p.priceDisplay,
    shortDesc: p.shortDesc,
    fullDesc: p.fullDesc,
    highlightsText: p.highlights.join(", "),
    imageUrl: p.imageUrl,
    featured: p.featured,
    visible: p.visible,
  };
}

export function AdminClient({
  initialAuthenticated,
  initialProducts,
  initialContact,
  persistentStorage,
}: AdminClientProps) {
  const [authenticated, setAuthenticated] = useState(initialAuthenticated);
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [activeTab, setActiveTab] = useState<"products" | "contact">("products");
  const [contactForm, setContactForm] = useState<ContactInfo>(initialContact);
  const [savingContact, setSavingContact] = useState(false);

  const [password, setPassword] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState("");

  const [notice, setNotice] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ProductFormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [formError, setFormError] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  async function refreshAllProducts() {
    const res = await fetch("/api/products?all=1", { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      setProducts(data.products ?? []);
    }
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoginError("");
    setLoginLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setLoginError(data?.error || "เข้าสู่ระบบไม่สำเร็จ");
        return;
      }
      setAuthenticated(true);
      setPassword("");
      await refreshAllProducts();
    } catch {
      setLoginError("เกิดข้อผิดพลาดในการเชื่อมต่อ");
    } finally {
      setLoginLoading(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setAuthenticated(false);
    setProducts([]);
    setNotice(null);
  }

  function openCreateModal() {
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      code: `BH-${Math.floor(100 + Math.random() * 900)}`,
    });
    setFormError("");
    setFormOpen(true);
  }

  function openEditModal(product: Product) {
    setEditingId(product.id);
    setForm(productToForm(product));
    setFormError("");
    setFormOpen(true);
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setFormError("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        setFormError(data?.error || "อัปโหลดรูปภาพไม่สำเร็จ");
        return;
      }
      setForm((prev) => ({ ...prev, imageUrl: data.url }));
    } catch {
      setFormError("ไม่สามารถอัปโหลดรูปภาพได้");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  async function handleSaveProduct(e: React.FormEvent) {
    e.preventDefault();
    setFormError("");
    if (!form.name.trim() || !form.category.trim() || !form.imageUrl.trim()) {
      setFormError("กรุณากรอกชื่อสินค้า หมวดหมู่ และรูปภาพให้ครบถ้วน");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        code: form.code.trim(),
        name: form.name.trim(),
        category: form.category.trim(),
        grade: form.grade.trim(),
        origin: form.origin.trim(),
        weightKg: Number(form.weightKg) || 45,
        approxPieces: form.approxPieces.trim(),
        priceDisplay: form.priceDisplay.trim(),
        shortDesc: form.shortDesc.trim(),
        fullDesc: form.fullDesc.trim(),
        highlights: form.highlightsText
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        imageUrl: form.imageUrl.trim(),
        featured: form.featured,
        visible: form.visible,
      };

      const url = editingId ? `/api/products/${editingId}` : "/api/products";
      const method = editingId ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setFormError(data?.error || "บันทึกข้อมูลไม่สำเร็จ");
        return;
      }

      await refreshAllProducts();
      setFormOpen(false);
      setNotice({
        type: "success",
        message: editingId
          ? "อัปเดตข้อมูลกระสอบเรียบร้อยแล้ว"
          : "เพิ่มรายการกระสอบใหม่ขึ้นหน้าแรกแล้ว",
      });
    } catch {
      setFormError("เกิดข้อผิดพลาดในการบันทึกข้อมูล");
    } finally {
      setSaving(false);
    }
  }

  async function handleQuickToggle(
    product: Product,
    field: "visible" | "featured"
  ) {
    try {
      const res = await fetch(`/api/products/${product.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ [field]: !product[field] }),
      });
      if (res.ok) {
        await refreshAllProducts();
      }
    } catch {
      setNotice({
        type: "error",
        message: "ไม่สามารถอัปเดตสถานะสินค้าได้",
      });
    }
  }

  async function handleDeleteProduct(id: string) {
    try {
      const res = await fetch(`/api/products/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setConfirmDeleteId(null);
        await refreshAllProducts();
        setNotice({
          type: "success",
          message: "ลบรายการสินค้าเรียบร้อยแล้ว",
        });
      }
    } catch {
      setNotice({
        type: "error",
        message: "ไม่สามารถลบรายการสินค้าได้",
      });
    }
  }

  async function handleSaveContact(e: React.FormEvent) {
    e.preventDefault();
    setSavingContact(true);
    try {
      const res = await fetch("/api/contact", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(contactForm),
      });
      const data = await res.json();
      if (!res.ok) {
        setNotice({
          type: "error",
          message: data?.error || "บันทึกข้อมูลติดต่อไม่สำเร็จ",
        });
        return;
      }
      setContactForm(data.contact);
      setNotice({
        type: "success",
        message: "บันทึกช่องทางติดต่อหน้า /contact เรียบร้อยแล้ว",
      });
    } catch {
      setNotice({
        type: "error",
        message: "เกิดข้อผิดพลาดในการบันทึกข้อมูลติดต่อ",
      });
    } finally {
      setSavingContact(false);
    }
  }

  // LOGIN SCREEN
  if (!authenticated) {
    return (
      <main className="mx-auto flex min-h-[calc(100vh-76px)] max-w-md items-center px-4 py-12">
        <div className="w-full rounded-lg border border-white/15 bg-[#111111] p-7 text-white shadow-xl sm:p-8">
          <div className="flex items-center gap-3.5 border-b border-white/10 pb-5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/logo.png"
              alt="LOOPERMAN VINTAGE CLOTHING"
              className="h-12 w-auto shrink-0 object-contain"
            />
            <div>
              <span className="font-flames text-sm tracking-wider text-[#EE5A0B]">
                LOOPERMAN BACKOFFICE
              </span>
              <h1 className="text-xl font-bold text-white">
                เข้าสู่ระบบหลังบ้าน
              </h1>
            </div>
          </div>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="admin-password"
                className="mb-1.5 block text-xs font-semibold text-white/80"
              >
                รหัสผ่านแอดมิน
              </label>
              <input
                id="admin-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="กรอกรหัสผ่าน..."
                className="w-full rounded-md border border-white/15 bg-[#181818] px-3.5 py-2.5 text-sm text-white placeholder:text-white/40 focus:border-[#EE5A0B] focus:outline-none"
              />
              <p className="mt-2 text-xs text-white/50">
                รหัสผ่านเริ่มต้น:{" "}
                <code className="rounded bg-[#1E1E1E] px-1.5 py-0.5 font-mono text-[#EE5A0B]">
                  admin1234
                </code>
              </p>
            </div>

            {loginError && (
              <div className="flex items-center gap-2 rounded-md border border-[#EE5A0B] bg-[#EE5A0B]/15 px-3 py-2 text-xs text-white">
                <AlertCircle className="h-4 w-4 shrink-0 text-[#EE5A0B]" />
                <span>{loginError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loginLoading}
              className="w-full rounded-md bg-[#EE5A0B] px-4 py-2.5 text-sm font-bold text-[#111111] transition-colors hover:bg-[#ff772e] disabled:opacity-60"
            >
              {loginLoading ? "กำลังตรวจสอบ..." : "เข้าสู่ระบบ"}
            </button>
          </form>
        </div>
      </main>
    );
  }

  const visibleCount = products.filter((p) => p.visible).length;

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      {/* Top Bar */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#111111]/25 pb-6 md:flex-row md:items-end">
        <div>
          <span className="font-flames text-sm tracking-wider text-[#111111]/80 uppercase">
            ADMIN CATALOG MANAGER
          </span>
          <h1 className="mt-1 text-3xl font-extrabold text-[#111111]">
            จัดการรายการกระสอบสินค้า
          </h1>
          <p className="mt-1 text-sm text-[#111111]/85">
            ทั้งหมด {products.length} รายการ · กำลังเปิดแสดงหน้าแรก{" "}
            {visibleCount} รายการ
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#111111] px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-black/85"
          >
            <Plus className="h-4 w-4 text-[#EE5A0B]" />
            <span>เพิ่มกระสอบใหม่</span>
          </button>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-md border border-[#111111] px-3.5 py-2 text-xs font-bold text-[#111111] transition-colors hover:bg-[#111111] hover:text-white"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span>ดูหน้าแรก</span>
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#111111]/40 px-3.5 py-2 text-xs font-semibold text-[#111111] transition-colors hover:bg-[#111111] hover:text-white"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>ออกจากระบบ</span>
          </button>
        </div>
      </div>

      {/* Notice */}
      {!persistentStorage && (
        <div className="mt-5 flex items-start gap-2.5 rounded-md border border-[#111111] bg-[#111111] px-4 py-3 text-xs leading-relaxed text-white">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#EE5A0B]" />
          <span>
            <strong className="text-[#EE5A0B]">โหมด Vercel ชั่วคราว (/tmp):</strong>{" "}
            ยังไม่ได้เชื่อมต่อ Redis/KV — ข้อมูลที่เพิ่มหรือแก้ไขบน Vercel จะรีเซ็ตเมื่อเซิร์ฟเวอร์รีสตาร์ท
            หากต้องการบันทึกถาวรให้เพิ่ม{" "}
            <code className="rounded bg-white/10 px-1 py-0.5 font-mono text-[#EE5A0B]">
              UPSTASH_REDIS_REST_URL
            </code>{" "}
            และ{" "}
            <code className="rounded bg-white/10 px-1 py-0.5 font-mono text-[#EE5A0B]">
              UPSTASH_REDIS_REST_TOKEN
            </code>{" "}
            ใน Vercel Environment Variables
          </span>
        </div>
      )}

      {notice && (
        <div className="mt-5 flex items-center justify-between gap-3 rounded-md bg-[#111111] px-4 py-3 text-xs font-medium text-white">
          <div className="flex items-center gap-2">
            {notice.type === "success" ? (
              <CheckCircle2 className="h-4 w-4 text-[#EE5A0B]" />
            ) : (
              <AlertCircle className="h-4 w-4 text-[#EE5A0B]" />
            )}
            <span>{notice.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="text-white/60 hover:text-[#EE5A0B]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Admin Tab Switcher */}
      <div className="mt-6 flex items-center gap-2">
        <button
          type="button"
          onClick={() => setActiveTab("products")}
          className={`rounded-md px-4 py-2 text-xs font-bold transition-colors ${
            activeTab === "products"
              ? "bg-[#111111] text-white"
              : "bg-[#111111]/15 text-[#111111] hover:bg-[#111111]/25"
          }`}
        >
          รายการสินค้า ({products.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("contact")}
          className={`rounded-md px-4 py-2 text-xs font-bold transition-colors ${
            activeTab === "contact"
              ? "bg-[#111111] text-white"
              : "bg-[#111111]/15 text-[#111111] hover:bg-[#111111]/25"
          }`}
        >
          ช่องทางติดต่อ (IG / FB / LINE / เบอร์ / เว็บ)
        </button>
      </div>

      {activeTab === "contact" ? (
        <section className="mt-4 rounded-lg bg-[#111111] p-5 text-white sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
            <div>
              <h2 className="text-lg font-bold text-white">
                แก้ไขช่องทางติดต่อบนหน้า /contact
              </h2>
              <p className="mt-0.5 text-xs text-white/60">
                อัปเดตชื่อบัญชี ลิงก์ และเบอร์โทรที่จะแสดงให้ลูกค้าเห็น
              </p>
            </div>
            <Link
              href="/contact"
              className="inline-flex items-center gap-1 rounded border border-white/20 px-3 py-1.5 text-xs font-semibold text-[#EE5A0B] hover:border-[#EE5A0B]"
            >
              <span>เปิดดูหน้าติดต่อ</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          </div>

          <form onSubmit={handleSaveContact} className="mt-5 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#EE5A0B]">
                  Instagram (ชื่อแสดงผล)
                </label>
                <input
                  type="text"
                  value={contactForm.instagramLabel}
                  onChange={(e) =>
                    setContactForm({
                      ...contactForm,
                      instagramLabel: e.target.value,
                    })
                  }
                  className="w-full rounded-md border border-white/15 bg-[#181818] px-3 py-2 text-sm text-white focus:border-[#EE5A0B] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-white/75">
                  Instagram URL
                </label>
                <input
                  type="text"
                  value={contactForm.instagramUrl}
                  onChange={(e) =>
                    setContactForm({
                      ...contactForm,
                      instagramUrl: e.target.value,
                    })
                  }
                  className="w-full rounded-md border border-white/15 bg-[#181818] px-3 py-2 text-sm text-white focus:border-[#EE5A0B] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#EE5A0B]">
                  Facebook (ชื่อเพจ)
                </label>
                <input
                  type="text"
                  value={contactForm.facebookLabel}
                  onChange={(e) =>
                    setContactForm({
                      ...contactForm,
                      facebookLabel: e.target.value,
                    })
                  }
                  className="w-full rounded-md border border-white/15 bg-[#181818] px-3 py-2 text-sm text-white focus:border-[#EE5A0B] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-white/75">
                  Facebook URL
                </label>
                <input
                  type="text"
                  value={contactForm.facebookUrl}
                  onChange={(e) =>
                    setContactForm({
                      ...contactForm,
                      facebookUrl: e.target.value,
                    })
                  }
                  className="w-full rounded-md border border-white/15 bg-[#181818] px-3 py-2 text-sm text-white focus:border-[#EE5A0B] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#EE5A0B]">
                  LINE ID
                </label>
                <input
                  type="text"
                  value={contactForm.lineLabel}
                  onChange={(e) =>
                    setContactForm({
                      ...contactForm,
                      lineLabel: e.target.value,
                    })
                  }
                  className="w-full rounded-md border border-white/15 bg-[#181818] px-3 py-2 text-sm text-white focus:border-[#EE5A0B] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-white/75">
                  LINE URL (เช่น https://line.me/ti/p/~@...)
                </label>
                <input
                  type="text"
                  value={contactForm.lineUrl}
                  onChange={(e) =>
                    setContactForm({
                      ...contactForm,
                      lineUrl: e.target.value,
                    })
                  }
                  className="w-full rounded-md border border-white/15 bg-[#181818] px-3 py-2 text-sm text-white focus:border-[#EE5A0B] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#EE5A0B]">
                  เบอร์โทรศัพท์ (แสดงผล)
                </label>
                <input
                  type="text"
                  value={contactForm.phoneLabel}
                  onChange={(e) =>
                    setContactForm({
                      ...contactForm,
                      phoneLabel: e.target.value,
                    })
                  }
                  className="w-full rounded-md border border-white/15 bg-[#181818] px-3 py-2 text-sm text-white focus:border-[#EE5A0B] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-white/75">
                  เบอร์โทรสำหรับกดโทรออก (ไม่มีขีด)
                </label>
                <input
                  type="text"
                  value={contactForm.phoneHref}
                  onChange={(e) =>
                    setContactForm({
                      ...contactForm,
                      phoneHref: e.target.value,
                    })
                  }
                  className="w-full rounded-md border border-white/15 bg-[#181818] px-3 py-2 text-sm text-white focus:border-[#EE5A0B] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#EE5A0B]">
                  เว็บไซต์ (ชื่อแสดงผล)
                </label>
                <input
                  type="text"
                  value={contactForm.websiteLabel}
                  onChange={(e) =>
                    setContactForm({
                      ...contactForm,
                      websiteLabel: e.target.value,
                    })
                  }
                  className="w-full rounded-md border border-white/15 bg-[#181818] px-3 py-2 text-sm text-white focus:border-[#EE5A0B] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-white/75">
                  เว็บไซต์ URL
                </label>
                <input
                  type="text"
                  value={contactForm.websiteUrl}
                  onChange={(e) =>
                    setContactForm({
                      ...contactForm,
                      websiteUrl: e.target.value,
                    })
                  }
                  className="w-full rounded-md border border-white/15 bg-[#181818] px-3 py-2 text-sm text-white focus:border-[#EE5A0B] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-white/75">
                เวลาทำการ
              </label>
              <input
                type="text"
                value={contactForm.openHours}
                onChange={(e) =>
                  setContactForm({
                    ...contactForm,
                    openHours: e.target.value,
                  })
                }
                className="w-full rounded-md border border-white/15 bg-[#181818] px-3 py-2 text-sm text-white focus:border-[#EE5A0B] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-white/75">
                หมายเหตุ / ที่ตั้งโกดัง
              </label>
              <textarea
                rows={2}
                value={contactForm.addressNote}
                onChange={(e) =>
                  setContactForm({
                    ...contactForm,
                    addressNote: e.target.value,
                  })
                }
                className="w-full rounded-md border border-white/15 bg-[#181818] px-3 py-2 text-sm text-white focus:border-[#EE5A0B] focus:outline-none"
              />
            </div>

            <div className="flex justify-end border-t border-white/10 pt-4">
              <button
                type="submit"
                disabled={savingContact}
                className="inline-flex items-center gap-1.5 rounded-md bg-[#EE5A0B] px-5 py-2 text-xs font-bold text-[#111111] hover:bg-[#ff772e] disabled:opacity-60"
              >
                <Save className="h-3.5 w-3.5" />
                <span>
                  {savingContact ? "กำลังบันทึก..." : "บันทึกข้อมูลติดต่อ"}
                </span>
              </button>
            </div>
          </form>
        </section>
      ) : (
        <>
      {/* Clean Stock Table / List */}
      <section className="mt-4 overflow-hidden rounded-lg bg-[#111111] text-white">
        {products.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-base font-semibold">ยังไม่มีรายการกระสอบในระบบ</p>
            <button
              type="button"
              onClick={openCreateModal}
              className="mt-4 inline-flex items-center gap-1.5 rounded-md bg-[#EE5A0B] px-4 py-2 text-xs font-bold text-[#111111]"
            >
              <Plus className="h-4 w-4" />
              <span>เพิ่มรายการแรก</span>
            </button>
          </div>
        ) : (
          <div className="divide-y divide-white/10">
            {products.map((product) => (
              <div
                key={product.id}
                className="flex flex-col justify-between gap-4 p-4 transition-colors hover:bg-[#161616] sm:flex-row sm:items-center sm:px-5"
              >
                <div className="flex items-start gap-4">
                  <div className="h-20 w-20 shrink-0 overflow-hidden rounded bg-[#1D1D1D]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={product.imageUrl}
                      alt={product.name}
                      className="h-full w-full object-cover"
                    />
                  </div>

                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-[11px]">
                      <span className="font-mono font-bold text-[#EE5A0B]">
                        {product.code}
                      </span>
                      <span className="text-white/30">·</span>
                      <span className="text-white/75">{product.category}</span>
                      <span className="text-white/30">·</span>
                      <span className="text-white/75">
                        {product.grade} · {product.weightKg} กก.
                      </span>
                      {!product.visible && (
                        <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] text-white/70">
                          ซ่อนจากหน้าแรก
                        </span>
                      )}
                      {product.featured && (
                        <span className="rounded bg-[#EE5A0B] px-1.5 py-0.5 text-[10px] font-bold text-[#111111]">
                          แนะนำ
                        </span>
                      )}
                    </div>

                    <h2 className="text-base font-bold text-white">
                      {product.name}
                    </h2>

                    <p className="line-clamp-1 text-xs text-white/55">
                      {product.priceDisplay} · {product.approxPieces} ·{" "}
                      {product.origin}
                    </p>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
                  <button
                    type="button"
                    onClick={() => handleQuickToggle(product, "visible")}
                    className={`inline-flex items-center gap-1 rounded px-2.5 py-1.5 text-xs font-medium transition-colors ${
                      product.visible
                        ? "bg-[#1C1C1C] text-white/85 hover:text-[#EE5A0B]"
                        : "bg-[#EE5A0B] font-bold text-[#111111]"
                    }`}
                  >
                    {product.visible ? (
                      <>
                        <Eye className="h-3.5 w-3.5 text-[#EE5A0B]" />
                        <span>แสดงอยู่</span>
                      </>
                    ) : (
                      <>
                        <EyeOff className="h-3.5 w-3.5" />
                        <span>เปิดแสดง</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleQuickToggle(product, "featured")}
                    className={`inline-flex items-center gap-1 rounded px-2.5 py-1.5 text-xs font-medium transition-colors ${
                      product.featured
                        ? "bg-white font-bold text-[#111111]"
                        : "bg-[#1C1C1C] text-white/75 hover:text-[#EE5A0B]"
                    }`}
                  >
                    <Sparkles className="h-3.5 w-3.5 text-[#EE5A0B]" />
                    <span>แนะนำ</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => openEditModal(product)}
                    className="inline-flex items-center gap-1 rounded bg-[#EE5A0B] px-3 py-1.5 text-xs font-bold text-[#111111] hover:bg-[#ff772e]"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    <span>แก้ไข</span>
                  </button>

                  {confirmDeleteId === product.id ? (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleDeleteProduct(product.id)}
                        className="rounded bg-[#EE5A0B] px-2.5 py-1.5 text-xs font-bold text-[#111111]"
                      >
                        ยืนยัน
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="rounded bg-[#222222] px-2.5 py-1.5 text-xs text-white"
                      >
                        ยกเลิก
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(product.id)}
                      className="inline-flex items-center gap-1 rounded border border-white/15 px-2.5 py-1.5 text-xs text-white/70 hover:border-[#EE5A0B] hover:text-[#EE5A0B]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>ลบ</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
        </>
      )}

      {/* CREATE / EDIT MODAL */}
      {formOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-xs sm:p-6"
          role="dialog"
          aria-modal="true"
          onClick={() => setFormOpen(false)}
        >
          <div
            className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-lg border border-white/15 bg-[#111111] text-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between bg-[#EE5A0B] px-5 py-3 text-[#111111]">
              <h2 className="text-sm font-bold">
                {editingId ? "แก้ไขข้อมูลกระสอบสินค้า" : "เพิ่มกระสอบสินค้าใหม่"}
              </h2>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="flex h-7 w-7 items-center justify-center rounded bg-[#111111] text-white hover:text-[#EE5A0B]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form
              onSubmit={handleSaveProduct}
              className="space-y-4 overflow-y-auto p-5 sm:p-6"
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-white/80">
                    รหัสกระสอบ *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.code}
                    onChange={(e) => setForm({ ...form, code: e.target.value })}
                    placeholder="เช่น BH-US07"
                    className="w-full rounded-md border border-white/15 bg-[#181818] px-3 py-2 text-sm text-white focus:border-[#EE5A0B] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-white/80">
                    หมวดหมู่ *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.category}
                    onChange={(e) =>
                      setForm({ ...form, category: e.target.value })
                    }
                    placeholder="เช่น เสื้อยืดวินเทจ"
                    className="w-full rounded-md border border-white/15 bg-[#181818] px-3 py-2 text-sm text-white focus:border-[#EE5A0B] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-white/80">
                  ชื่อรายการกระสอบ *
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="เช่น กระสอบเสื้อยืดวินเทจ USA ลายการ์ตูน & 90s"
                  className="w-full rounded-md border border-white/15 bg-[#181818] px-3 py-2 text-sm text-white focus:border-[#EE5A0B] focus:outline-none"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-4">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-white/80">
                    เกรดคัดผ้า
                  </label>
                  <input
                    type="text"
                    value={form.grade}
                    onChange={(e) => setForm({ ...form, grade: e.target.value })}
                    className="w-full rounded-md border border-white/15 bg-[#181818] px-3 py-2 text-sm text-white focus:border-[#EE5A0B] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-white/80">
                    แหล่งนำเข้า
                  </label>
                  <input
                    type="text"
                    value={form.origin}
                    onChange={(e) =>
                      setForm({ ...form, origin: e.target.value })
                    }
                    className="w-full rounded-md border border-white/15 bg-[#181818] px-3 py-2 text-sm text-white focus:border-[#EE5A0B] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-white/80">
                    น้ำหนัก (กก.)
                  </label>
                  <input
                    type="number"
                    min="1"
                    step="0.5"
                    value={form.weightKg}
                    onChange={(e) =>
                      setForm({ ...form, weightKg: e.target.value })
                    }
                    className="w-full rounded-md border border-white/15 bg-[#181818] px-3 py-2 text-sm text-white focus:border-[#EE5A0B] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-white/80">
                    จำนวนตัวโดยประมาณ
                  </label>
                  <input
                    type="text"
                    value={form.approxPieces}
                    onChange={(e) =>
                      setForm({ ...form, approxPieces: e.target.value })
                    }
                    className="w-full rounded-md border border-white/15 bg-[#181818] px-3 py-2 text-sm text-white focus:border-[#EE5A0B] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-white/80">
                  ข้อความแสดงราคา / เรทโชว์ (โชว์อย่างเดียว)
                </label>
                <input
                  type="text"
                  value={form.priceDisplay}
                  onChange={(e) =>
                    setForm({ ...form, priceDisplay: e.target.value })
                  }
                  className="w-full rounded-md border border-white/15 bg-[#181818] px-3 py-2 text-sm text-white focus:border-[#EE5A0B] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-white/80">
                  คำอธิบายสั้น (แสดงบนการ์ดหน้าแรก)
                </label>
                <input
                  type="text"
                  value={form.shortDesc}
                  onChange={(e) =>
                    setForm({ ...form, shortDesc: e.target.value })
                  }
                  className="w-full rounded-md border border-white/15 bg-[#181818] px-3 py-2 text-sm text-white focus:border-[#EE5A0B] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-white/80">
                  รายละเอียดเต็ม (แสดงในหน้าต่างป๊อปอัพ)
                </label>
                <textarea
                  rows={3}
                  value={form.fullDesc}
                  onChange={(e) =>
                    setForm({ ...form, fullDesc: e.target.value })
                  }
                  className="w-full rounded-md border border-white/15 bg-[#181818] px-3 py-2 text-sm text-white focus:border-[#EE5A0B] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-white/80">
                  จุดเด่น (คั่นด้วยเครื่องหมายจุลภาค , )
                </label>
                <input
                  type="text"
                  value={form.highlightsText}
                  onChange={(e) =>
                    setForm({ ...form, highlightsText: e.target.value })
                  }
                  className="w-full rounded-md border border-white/15 bg-[#181818] px-3 py-2 text-sm text-white focus:border-[#EE5A0B] focus:outline-none"
                />
              </div>

              {/* Image Upload */}
              <div className="rounded-md border border-white/15 bg-[#161616] p-4">
                <label className="mb-2 block text-xs font-semibold text-[#EE5A0B]">
                  รูปภาพกระสอบ * (อัปโหลดหรือใส่ URL)
                </label>

                <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                  <div className="h-20 w-20 shrink-0 overflow-hidden rounded bg-[#222222]">
                    {form.imageUrl && (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={form.imageUrl}
                        alt="Preview"
                        className="h-full w-full object-cover"
                      />
                    )}
                  </div>

                  <div className="flex-1 space-y-2.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/gif"
                        onChange={handleImageUpload}
                        className="hidden"
                      />
                      <button
                        type="button"
                        disabled={uploading}
                        onClick={() => fileInputRef.current?.click()}
                        className="inline-flex items-center gap-1.5 rounded bg-[#EE5A0B] px-3 py-1.5 text-xs font-bold text-[#111111] hover:bg-[#ff772e] disabled:opacity-60"
                      >
                        <Upload className="h-3.5 w-3.5" />
                        <span>
                          {uploading ? "กำลังอัปโหลด..." : "อัปโหลดรูปภาพ"}
                        </span>
                      </button>

                      <input
                        type="text"
                        required
                        value={form.imageUrl}
                        onChange={(e) =>
                          setForm({ ...form, imageUrl: e.target.value })
                        }
                        className="min-w-[200px] flex-1 rounded border border-white/15 bg-[#111111] px-3 py-1.5 text-xs text-white focus:border-[#EE5A0B] focus:outline-none"
                      />
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {PRESET_IMAGES.map((preset) => (
                        <button
                          key={preset.url}
                          type="button"
                          onClick={() =>
                            setForm({ ...form, imageUrl: preset.url })
                          }
                          className={`rounded px-2 py-1 text-[11px] transition-colors ${
                            form.imageUrl === preset.url
                              ? "bg-[#EE5A0B] font-bold text-[#111111]"
                              : "bg-[#222222] text-white/70 hover:text-[#EE5A0B]"
                          }`}
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Toggles */}
              <div className="flex flex-wrap gap-6 border-t border-white/10 pt-3">
                <label className="flex cursor-pointer items-center gap-2 text-sm text-white">
                  <input
                    type="checkbox"
                    checked={form.visible}
                    onChange={(e) =>
                      setForm({ ...form, visible: e.target.checked })
                    }
                    className="h-4 w-4 accent-[#EE5A0B]"
                  />
                  <span>เปิดแสดงบนหน้าแรก</span>
                </label>

                <label className="flex cursor-pointer items-center gap-2 text-sm text-white">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) =>
                      setForm({ ...form, featured: e.target.checked })
                    }
                    className="h-4 w-4 accent-[#EE5A0B]"
                  />
                  <span>ติดป้ายสินค้าแนะนำ</span>
                </label>
              </div>

              {formError && (
                <div className="flex items-center gap-2 rounded border border-[#EE5A0B] bg-[#EE5A0B]/15 px-3 py-2 text-xs text-white">
                  <AlertCircle className="h-4 w-4 shrink-0 text-[#EE5A0B]" />
                  <span>{formError}</span>
                </div>
              )}

              <div className="flex items-center justify-end gap-2.5 border-t border-white/10 pt-4">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="rounded-md bg-[#222222] px-4 py-2 text-xs font-semibold text-white hover:bg-[#2b2b2b]"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-md bg-[#EE5A0B] px-5 py-2 text-xs font-bold text-[#111111] hover:bg-[#ff772e] disabled:opacity-60"
                >
                  {saving
                    ? "กำลังบันทึก..."
                    : editingId
                    ? "บันทึกการแก้ไข"
                    : "เพิ่มกระสอบขึ้นหน้าแรก"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
