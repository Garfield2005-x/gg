import { promises as fs } from "fs";
import path from "path";
import type { ContactInfo, ContactInput } from "@/types/contact";

const BUNDLED_CONTACT_FILE = path.join(process.cwd(), "data", "contact.json");
const IS_VERCEL = process.env.VERCEL === "1";
const DATA_DIR = IS_VERCEL
  ? path.join("/tmp", "looperman-data")
  : path.join(process.cwd(), "data");
const CONTACT_FILE = path.join(DATA_DIR, "contact.json");

const REDIS_URL =
  process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || "";
const REDIS_TOKEN =
  process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || "";
const REDIS_KEY = "looperman:contact:v1";

const DEFAULT_CONTACT: ContactInfo = {
  instagramLabel: "@looperman.vintage",
  instagramUrl: "https://instagram.com/looperman.vintage",
  facebookLabel: "LOOPERMAN Vintage Clothing",
  facebookUrl: "https://facebook.com/looperman.vintage",
  lineLabel: "@loopermanbale",
  lineUrl: "https://line.me/ti/p/~@loopermanbale",
  phoneLabel: "089-000-0000",
  phoneHref: "0890000000",
  websiteLabel: "www.loopermanvintage.com",
  websiteUrl: "https://www.loopermanvintage.com",
  addressNote:
    "โกดัง LOOPERMAN VINTAGE CLOTHING CO.,LTD — นัดเข้าชมหน้ากระสอบจริงหรือสอบถามรอบตู้เข้าใหม่ได้ผ่านช่องทางด้านบน",
  openHours: "เปิดบริการทุกวัน 09:30 – 19:00 น.",
  updatedAt: "2026-12-06T08:00:00.000Z",
};

async function readFromRedis(): Promise<ContactInfo | null> {
  if (!REDIS_URL || !REDIS_TOKEN) return null;
  const res = await fetch(`${REDIS_URL}/get/${REDIS_KEY}`, {
    headers: { Authorization: `Bearer ${REDIS_TOKEN}` },
    cache: "no-store",
  });
  if (!res.ok) return null;
  const data = (await res.json()) as { result?: string | null };
  if (!data?.result) return null;
  return JSON.parse(data.result) as ContactInfo;
}

async function writeToRedis(info: ContactInfo): Promise<void> {
  if (!REDIS_URL || !REDIS_TOKEN) return;
  await fetch(`${REDIS_URL}/set/${REDIS_KEY}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${REDIS_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(JSON.stringify(info)),
  });
}

async function ensureContactFile(): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    await fs.access(CONTACT_FILE);
  } catch {
    let initial = DEFAULT_CONTACT;
    if (IS_VERCEL) {
      try {
        const bundled = await fs.readFile(BUNDLED_CONTACT_FILE, "utf-8");
        initial = { ...DEFAULT_CONTACT, ...(JSON.parse(bundled) as Partial<ContactInfo>) };
      } catch {
        initial = DEFAULT_CONTACT;
      }
    }
    await fs.writeFile(
      CONTACT_FILE,
      JSON.stringify(initial, null, 2),
      "utf-8"
    );
  }
}

export async function getContactInfo(): Promise<ContactInfo> {
  if (REDIS_URL && REDIS_TOKEN) {
    const cached = await readFromRedis();
    if (cached) return { ...DEFAULT_CONTACT, ...cached };
    let initial = DEFAULT_CONTACT;
    try {
      const bundled = await fs.readFile(BUNDLED_CONTACT_FILE, "utf-8");
      initial = { ...DEFAULT_CONTACT, ...(JSON.parse(bundled) as Partial<ContactInfo>) };
    } catch {
      initial = DEFAULT_CONTACT;
    }
    await writeToRedis(initial);
    return initial;
  }

  await ensureContactFile();
  const raw = await fs.readFile(CONTACT_FILE, "utf-8");
  const parsed = JSON.parse(raw) as Partial<ContactInfo>;
  return {
    ...DEFAULT_CONTACT,
    ...parsed,
  };
}

export async function updateContactInfo(
  patch: Partial<ContactInput>
): Promise<ContactInfo> {
  const current = await getContactInfo();
  const next: ContactInfo = {
    ...current,
    ...patch,
    updatedAt: new Date().toISOString(),
  };

  if (REDIS_URL && REDIS_TOKEN) {
    await writeToRedis(next);
  } else {
    await ensureContactFile();
    await fs.writeFile(CONTACT_FILE, JSON.stringify(next, null, 2), "utf-8");
  }
  return next;
}
