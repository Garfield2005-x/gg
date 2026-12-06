import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import {
  deleteProduct,
  getProductById,
  updateProduct,
} from "@/lib/products-store";
import type { ProductInput } from "@/types/product";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const product = await getProductById(id);
  if (!product) {
    return NextResponse.json({ error: "ไม่พบสินค้า" }, { status: 404 });
  }
  return NextResponse.json({ product });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  try {
    const body = await req.json();
    const patch: Partial<ProductInput> = {};

    if (typeof body.code === "string") patch.code = body.code.trim();
    if (typeof body.name === "string") patch.name = body.name.trim();
    if (typeof body.category === "string") patch.category = body.category.trim();
    if (typeof body.grade === "string") patch.grade = body.grade.trim();
    if (typeof body.origin === "string") patch.origin = body.origin.trim();
    if (body.weightKg !== undefined) {
      const w = Number(body.weightKg);
      if (Number.isFinite(w) && w > 0) patch.weightKg = w;
    }
    if (typeof body.approxPieces === "string")
      patch.approxPieces = body.approxPieces.trim();
    if (typeof body.priceDisplay === "string")
      patch.priceDisplay = body.priceDisplay.trim();
    if (typeof body.shortDesc === "string")
      patch.shortDesc = body.shortDesc.trim();
    if (typeof body.fullDesc === "string") patch.fullDesc = body.fullDesc.trim();
    if (Array.isArray(body.highlights)) {
      patch.highlights = body.highlights
        .map((h: unknown) => (typeof h === "string" ? h.trim() : ""))
        .filter(Boolean)
        .slice(0, 8);
    }
    if (typeof body.imageUrl === "string") patch.imageUrl = body.imageUrl.trim();
    if (typeof body.featured === "boolean") patch.featured = body.featured;
    if (typeof body.visible === "boolean") patch.visible = body.visible;

    const updated = await updateProduct(id, patch);
    if (!updated) {
      return NextResponse.json({ error: "ไม่พบสินค้า" }, { status: 404 });
    }
    return NextResponse.json({ product: updated });
  } catch {
    return NextResponse.json(
      { error: "ไม่สามารถอัปเดตสินค้าได้" },
      { status: 400 }
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const deleted = await deleteProduct(id);
  if (!deleted) {
    return NextResponse.json({ error: "ไม่พบสินค้า" }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
