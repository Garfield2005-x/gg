import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import {
  createProduct,
  getAllProducts,
  getVisibleProducts,
} from "@/lib/products-store";
import type { ProductInput } from "@/types/product";

function sanitizeString(val: unknown, fallback = ""): string {
  return typeof val === "string" ? val.trim() : fallback;
}

export async function GET(req: NextRequest) {
  const includeAll = req.nextUrl.searchParams.get("all") === "1";
  if (includeAll) {
    const authed = await isAdminAuthenticated();
    if (!authed) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const products = await getAllProducts();
    return NextResponse.json({ products });
  }

  const products = await getVisibleProducts();
  return NextResponse.json({ products });
}

export async function POST(req: NextRequest) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json(
      { error: "กรุณาเข้าสู่ระบบแอดมินก่อนเพิ่มสินค้า" },
      { status: 401 }
    );
  }

  try {
    const body = await req.json();
    const name = sanitizeString(body?.name);
    const category = sanitizeString(body?.category);
    const imageUrl = sanitizeString(body?.imageUrl);

    if (!name || !category || !imageUrl) {
      return NextResponse.json(
        { error: "กรุณากรอกชื่อสินค้า หมวดหมู่ และรูปภาพให้ครบถ้วน" },
        { status: 400 }
      );
    }

    const weightNum = Number(body?.weightKg);
    const weightKg = Number.isFinite(weightNum) && weightNum > 0 ? weightNum : 45;

    const highlights = Array.isArray(body?.highlights)
      ? body.highlights
          .map((item: unknown) => sanitizeString(item))
          .filter(Boolean)
          .slice(0, 8)
      : [];

    const input: ProductInput = {
      code: sanitizeString(body?.code, `BH-${Date.now().toString().slice(-4)}`),
      name,
      category,
      grade: sanitizeString(body?.grade, "เกรด A"),
      origin: sanitizeString(body?.origin, "USA / Japan"),
      weightKg,
      approxPieces: sanitizeString(body?.approxPieces, "100–150 ตัว"),
      priceDisplay: sanitizeString(
        body?.priceDisplay,
        "แสดงข้อมูลสินค้า (สอบถามเรทหน้าโกดัง)"
      ),
      shortDesc: sanitizeString(body?.shortDesc, name),
      fullDesc: sanitizeString(body?.fullDesc, sanitizeString(body?.shortDesc, name)),
      highlights,
      imageUrl,
      featured: Boolean(body?.featured),
      visible: body?.visible === undefined ? true : Boolean(body.visible),
    };

    const created = await createProduct(input);
    return NextResponse.json({ product: created }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "ไม่สามารถบันทึกข้อมูลสินค้าได้" },
      { status: 400 }
    );
  }
}
