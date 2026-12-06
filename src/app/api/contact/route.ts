import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { getContactInfo, updateContactInfo } from "@/lib/contact-store";
import type { ContactInput } from "@/types/contact";

export async function GET() {
  const contact = await getContactInfo();
  return NextResponse.json({ contact });
}

export async function PATCH(req: NextRequest) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const patch: Partial<ContactInput> = {};

    const stringFields: Array<keyof ContactInput> = [
      "instagramLabel",
      "instagramUrl",
      "facebookLabel",
      "facebookUrl",
      "lineLabel",
      "lineUrl",
      "phoneLabel",
      "phoneHref",
      "websiteLabel",
      "websiteUrl",
      "addressNote",
      "openHours",
    ];

    for (const key of stringFields) {
      if (typeof body?.[key] === "string") {
        patch[key] = body[key].trim();
      }
    }

    const contact = await updateContactInfo(patch);
    return NextResponse.json({ contact });
  } catch {
    return NextResponse.json(
      { error: "ไม่สามารถบันทึกข้อมูลติดต่อได้" },
      { status: 400 }
    );
  }
}
