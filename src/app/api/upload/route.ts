import { NextRequest, NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import crypto from "crypto";
import { isAdminAuthenticated } from "@/lib/auth";

const ALLOWED_EXTENSIONS = new Set([".png", ".jpg", ".jpeg", ".webp", ".gif"]);
const MIME_BY_EXT: Record<string, string> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
};
const MAX_SIZE_BYTES = 5 * 1024 * 1024;
const MAX_VERCEL_INLINE_BYTES = 1.5 * 1024 * 1024;

export async function POST(req: NextRequest) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "ไม่พบไฟล์รูปภาพ" },
        { status: 400 }
      );
    }

    if (file.size > MAX_SIZE_BYTES) {
      return NextResponse.json(
        { error: "ไฟล์รูปภาพต้องมีขนาดไม่เกิน 5MB" },
        { status: 400 }
      );
    }

    const ext = path.extname(file.name).toLowerCase() || ".jpg";
    if (!ALLOWED_EXTENSIONS.has(ext)) {
      return NextResponse.json(
        { error: "รองรับเฉพาะไฟล์ .png, .jpg, .jpeg, .webp, .gif" },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());

    // On Vercel serverless, public/ is read-only; return a Data URI for compact images
    if (process.env.VERCEL === "1") {
      if (buffer.byteLength > MAX_VERCEL_INLINE_BYTES) {
        return NextResponse.json(
          {
            error:
              "บน Vercel รองรับอัปโหลดไฟล์ไม่เกิน 1.5MB (หรือวางลิงก์รูปภาพ URL โดยตรง)",
          },
          { status: 400 }
        );
      }
      const mime = MIME_BY_EXT[ext] || "image/jpeg";
      const dataUrl = `data:${mime};base64,${buffer.toString("base64")}`;
      return NextResponse.json({ url: dataUrl }, { status: 201 });
    }

    const uploadDir = path.join(process.cwd(), "public", "uploads");
    await fs.mkdir(uploadDir, { recursive: true });

    const filename = `bale-${Date.now()}-${crypto.randomBytes(3).toString("hex")}${ext}`;
    await fs.writeFile(path.join(uploadDir, filename), buffer);

    return NextResponse.json({ url: `/uploads/${filename}` }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "อัปโหลดรูปภาพไม่สำเร็จ" },
      { status: 500 }
    );
  }
}
