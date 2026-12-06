import { promises as fs } from "fs";
import path from "path";
import crypto from "crypto";
import type { Product, ProductInput } from "@/types/product";

const BUNDLED_PRODUCTS_FILE = path.join(process.cwd(), "data", "products.json");
const IS_VERCEL = process.env.VERCEL === "1";
const DATA_DIR = IS_VERCEL
  ? path.join("/tmp", "looperman-data")
  : path.join(process.cwd(), "data");
const PRODUCTS_FILE = path.join(DATA_DIR, "products.json");

const REDIS_URL =
  process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || "";
const REDIS_TOKEN =
  process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || "";
const REDIS_KEY = "looperman:products:v1";

export function isPersistentStorageConfigured(): boolean {
  return !IS_VERCEL || Boolean(REDIS_URL && REDIS_TOKEN);
}

const SEED_PRODUCTS: Product[] = [
  {
    id: "bale-usa-tees-01",
    code: "BH-US01",
    name: "กระสอบเสื้อยืดวินเทจ USA 90s คัดหัวผ้า",
    category: "เสื้อยืดวินเทจ",
    grade: "เกรด A+",
    origin: "USA",
    weightKg: 45,
    approxPieces: "200–240 ตัว",
    priceDisplay: "เรทโชว์หน้าโกดัง 6,900 บาท / กระสอบ",
    shortDesc:
      "รวมเสื้อยืดวินเทจนำเข้าอเมริกา ลายวง ลายการ์ตูน สปอร์ต และผ้า Cotton 100% คละไซส์ยอดนิยม",
    fullDesc:
      "กระสอบเสื้อยืดมือสองนำเข้าจากอเมริกา เกรด A+ คัดหัวผ้าแน่น ๆ เหมาะสำหรับร้านคัดขายปลีกและสายวินเทจ ในกระสอบคละทั้งเสื้อลายสกรีนยุค 90s–Y2K, เสื้อวงดนตรี, เสื้อทีมกีฬา, เสื้อสีพื้นผ้าหนา และแขนจั๊มบางส่วน สัดส่วนไซส์ส่วนใหญ่ M, L, XL สภาพผ้าสะอาด พร้อมนำไปซักรีดขึ้นราวโชว์ได้ทันที (แสดงข้อมูลเพื่อการรับชมสินค้าเท่านั้น)",
    highlights: [
      "Cotton 100%",
      "นำเข้า USA แท้",
      "คัดหัวผ้าเกรด A+",
      "คละไซส์ M–XL",
    ],
    imageUrl: "/images/products/vintage-tees-bale.jpg",
    featured: true,
    visible: true,
    createdAt: "2026-12-01T08:00:00.000Z",
    updatedAt: "2026-12-01T08:00:00.000Z",
  },
  {
    id: "bale-denim-jeans-02",
    code: "BH-DN02",
    name: "กระสอบกางเกงยีนส์วินเทจ ทรงกระบอก-ขาม้า",
    category: "กางเกงยีนส์",
    grade: "เกรด A",
    origin: "USA / Mexico",
    weightKg: 80,
    approxPieces: "110–130 ตัว",
    priceDisplay: "เรทโชว์หน้าโกดัง 8,500 บาท / กระสอบ",
    shortDesc:
      "รวมยีนส์ฟอกสียุคเก่า ทรงตรง ทรงกระบอกใหญ่ และเดนิมผ้าด้านสีเข้ม–สีเฟดธรรมชาติ",
    fullDesc:
      "กระสอบกางเกงยีนส์น้ำหนักเต็ม 80 กิโลกรัม อัดแน่นด้วยยีนส์ขากระบอกตรง กระบอกใหญ่ และขาม้าวินเทจ มีทั้งสีเข้ม ยีนส์ฟอกสนิม สีดำฟอก และฟ้าอ่อน เฟดสวยเป็นธรรมชาติ เนื้อผ้าเดนิมหนา ทนทาน เหมาะสำหรับพ่อค้าแม่ค้าตลาดนัด สายสตรีท หรือร้านรีเมคกางเกงยีนส์ (เว็บไซต์โชว์แค็ตตาล็อกสินค้า ไม่มีระบบซื้อขายออนไลน์)",
    highlights: [
      "เดนิมผ้าหนา",
      "80 กก. จุใจ",
      "เฟดธรรมชาติสวย",
      "คละเอว 28–38",
    ],
    imageUrl: "/images/products/denim-jeans-bale.jpg",
    featured: true,
    visible: true,
    createdAt: "2026-12-02T08:00:00.000Z",
    updatedAt: "2026-12-02T08:00:00.000Z",
  },
  {
    id: "bale-flannel-shirts-03",
    code: "BH-FL03",
    name: "กระสอบเสื้อเชิ้ตลายสก๊อต แฟลนเนล & เชิ้ตทำงาน",
    category: "เสื้อเชิ้ต / แฟลนเนล",
    grade: "เกรด A",
    origin: "Japan / USA",
    weightKg: 45,
    approxPieces: "120–145 ตัว",
    priceDisplay: "เรทโชว์หน้าโกดัง 4,800 บาท / กระสอบ",
    shortDesc:
      "เชิ้ตผ้าสำลีลายสก๊อตโทนคลาสสิก ใส่คลุมหรือใส่เดี่ยว ทรงสวย กระดุมครบ คัดสภาพดี",
    fullDesc:
      "กระสอบเสื้อเชิ้ตแฟลนเนลและเชิ้ตลำลองแขนยาว ลายสก๊อตสีส้มอิฐ ดำ ครีม น้ำตาล และโทนเอิร์ธโทนยอดนิยม เนื้อผ้านุ่ม ใส่สบาย เหมาะทั้งใส่คลุมสไตล์สตรีทและแต่งแนววินเทจ ตรวจสอบกระดุมและตะเข็บเบื้องต้นจากโรงคัดแล้ว น้ำหนัก 45 กิโลกรัม เปิดง่าย ขายคล่องทุกฤดู",
    highlights: [
      "ผ้าแฟลนเนลนุ่ม",
      "ลายสก๊อตยอดฮิต",
      "กระดุมครบ",
      "45 กก. เปิดง่าย",
    ],
    imageUrl: "/images/products/flannel-shirts-bale.jpg",
    featured: false,
    visible: true,
    createdAt: "2026-12-03T08:00:00.000Z",
    updatedAt: "2026-12-03T08:00:00.000Z",
  },
  {
    id: "bale-hoodies-04",
    code: "BH-HD04",
    name: "กระสอบฮู้ดดี้ & สเวตเตอร์ผ้าหนา Heavyweight",
    category: "สเวตเตอร์ / ฮู้ดดี้",
    grade: "เกรด A+",
    origin: "USA / Korea",
    weightKg: 45,
    approxPieces: "75–95 ตัว",
    priceDisplay: "เรทโชว์หน้าโกดัง 5,900 บาท / กระสอบ",
    shortDesc:
      "เสื้อกันหนาวฮู้ดดี้สวมหัว ซิปหน้า และสเวตเตอร์คอกลมงานปัก–สกรีนสไตล์อเมริกัน",
    fullDesc:
      "กระสอบเสื้อฮู้ดดี้และสเวตเตอร์คอกลมผ้าหนาเกรด A+ รวมงานสกรีนมหาวิทยาลัย ทีมกีฬา และเสื้อพื้นโทนสีดำ ส้ม เทา กรมท่า ทรง Oversize ใส่สวย ผ้าฟลีซด้านในนุ่มอุ่น มีทั้งแบบมีหมวกและคอกลม เหมาะสำหรับหน้าหนาวและร้านเสื้อผ้าสไตล์สตรีทแฟชั่น",
    highlights: [
      "ผ้าหนา Heavyweight",
      "ทรง Oversize",
      "งานปัก & สกรีน",
      "เกรด A+ หัวผ้า",
    ],
    imageUrl: "/images/products/hoodies-sweatshirts-bale.jpg",
    featured: true,
    visible: true,
    createdAt: "2026-12-04T08:00:00.000Z",
    updatedAt: "2026-12-04T08:00:00.000Z",
  },
  {
    id: "bale-workwear-05",
    code: "BH-WK05",
    name: "กระสอบแจ็คเก็ตเวิร์คแวร์ & เสื้อคลุมแคนวาส",
    category: "แจ็คเก็ต / เวิร์คแวร์",
    grade: "เกรดพรีเมียม",
    origin: "USA",
    weightKg: 50,
    approxPieces: "50–65 ตัว",
    priceDisplay: "เรทโชว์หน้าโกดัง 9,800 บาท / กระสอบ",
    shortDesc:
      "รวมแจ็คเก็ตผ้าแคนวาส แจ็คเก็ตยีนส์ เสื้อช่าง และบอมเบอร์ลุย ๆ สายวินเทจห้ามพลาด",
    fullDesc:
      "กระสอบพรีเมียมสำหรับสาย Workwear และ Street Vintage โดยเฉพาะ รวมแจ็คเก็ตผ้าแคนวาสหนา เสื้อคลุมช่างซิปทองเหลือง แจ็คเก็ตยีนส์ซับใน และบอมเบอร์แจ็คเก็ต ดีเทลกระเป๋าหน้าและปกคอสวยเป็นเอกลักษณ์ น้ำหนัก 50 กิโลกรัม จำนวนตัวเน้นคุณภาพสูงต่อชิ้น",
    highlights: [
      "ผ้าแคนวาสหนา",
      "สาย Workwear แท้",
      "เกรดพรีเมียม",
      "มูลค่าต่อตัวสูง",
    ],
    imageUrl: "/images/products/workwear-jackets-bale.jpg",
    featured: false,
    visible: true,
    createdAt: "2026-12-05T08:00:00.000Z",
    updatedAt: "2026-12-05T08:00:00.000Z",
  },
  {
    id: "bale-kfashion-06",
    code: "BH-KJ06",
    name: "กระสอบแฟชั่นรวมเกาหลี-ญี่ปุ่น คัดสะอาดพร้อมโชว์",
    category: "แฟชั่นเกาหลี-ญี่ปุ่น",
    grade: "เกรด A",
    origin: "Korea / Japan",
    weightKg: 100,
    approxPieces: "280–340 ตัว",
    priceDisplay: "เรทโชว์หน้าโกดัง 6,200 บาท / กระสอบ",
    shortDesc:
      "มิกซ์เสื้อไหมพรมบาง เบลาส์ คาร์ดิแกน และเสื้อคลุมมินิมอลโทนสีละมุนจากเกาหลี-ญี่ปุ่น",
    fullDesc:
      "กระสอบใหญ่ 100 กิโลกรัม รวมเสื้อผ้าแฟชั่นวัยรุ่นและวัยทำงานสไตล์เกาหลี–ญี่ปุ่น คละแบบทั้งเสื้อเชิ้ตโอเวอร์ไซส์ เสื้อไหมพรมทอละเอียด คาร์ดิแกน และกางเกง/กระโปรงบางส่วน โทนสีสุภาพสะอาดตา เน้นความคุ้มค่าจำนวนตัวเยอะ เปิดกระสอบเดียวจัดเต็มหน้าร้านได้ครบทุกสไตล์",
    highlights: [
      "100 กก. คุ้มสุด",
      "สไตล์มินิมอล",
      "จำนวนตัวเยอะ",
      "คัดสะอาดญี่ปุ่น-เกาหลี",
    ],
    imageUrl: "/images/products/kfashion-mix-bale.jpg",
    featured: false,
    visible: true,
    createdAt: "2026-12-06T08:00:00.000Z",
    updatedAt: "2026-12-06T08:00:00.000Z",
  },
];

async function readFromRedis(): Promise<Product[] | null> {
  if (!REDIS_URL || !REDIS_TOKEN) return null;
  const res = await fetch(`${REDIS_URL}/get/${REDIS_KEY}`, {
    headers: { Authorization: `Bearer ${REDIS_TOKEN}` },
    cache: "no-store",
  });
  if (!res.ok) return null;
  const data = (await res.json()) as { result?: string | null };
  if (!data?.result) return null;
  return JSON.parse(data.result) as Product[];
}

async function writeToRedis(items: Product[]): Promise<void> {
  if (!REDIS_URL || !REDIS_TOKEN) return;
  await fetch(`${REDIS_URL}/set/${REDIS_KEY}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${REDIS_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(JSON.stringify(items)),
  });
}

async function ensureStoreFile(): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    await fs.access(PRODUCTS_FILE);
  } catch {
    let initialData = SEED_PRODUCTS;
    if (IS_VERCEL) {
      try {
        const bundled = await fs.readFile(BUNDLED_PRODUCTS_FILE, "utf-8");
        initialData = JSON.parse(bundled) as Product[];
      } catch {
        initialData = SEED_PRODUCTS;
      }
    }
    await fs.writeFile(
      PRODUCTS_FILE,
      JSON.stringify(initialData, null, 2),
      "utf-8"
    );
  }
}

async function saveAllProducts(items: Product[]): Promise<void> {
  if (REDIS_URL && REDIS_TOKEN) {
    await writeToRedis(items);
    return;
  }
  await ensureStoreFile();
  await fs.writeFile(PRODUCTS_FILE, JSON.stringify(items, null, 2), "utf-8");
}

export async function getAllProducts(): Promise<Product[]> {
  let parsed: Product[] | null = null;
  if (REDIS_URL && REDIS_TOKEN) {
    parsed = await readFromRedis();
    if (!parsed) {
      try {
        const bundled = await fs.readFile(BUNDLED_PRODUCTS_FILE, "utf-8");
        parsed = JSON.parse(bundled) as Product[];
      } catch {
        parsed = SEED_PRODUCTS;
      }
      await writeToRedis(parsed);
    }
  } else {
    await ensureStoreFile();
    const raw = await fs.readFile(PRODUCTS_FILE, "utf-8");
    parsed = JSON.parse(raw) as Product[];
  }

  return parsed.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export async function getVisibleProducts(): Promise<Product[]> {
  const all = await getAllProducts();
  return all.filter((p) => p.visible);
}

export async function getProductById(id: string): Promise<Product | null> {
  const all = await getAllProducts();
  return all.find((p) => p.id === id) ?? null;
}

export async function createProduct(input: ProductInput): Promise<Product> {
  const all = await getAllProducts();
  const now = new Date().toISOString();
  const newProduct: Product = {
    ...input,
    id: `bale-${crypto.randomBytes(4).toString("hex")}`,
    createdAt: now,
    updatedAt: now,
  };
  all.unshift(newProduct);
  await saveAllProducts(all);
  return newProduct;
}

export async function updateProduct(
  id: string,
  patch: Partial<ProductInput>
): Promise<Product | null> {
  const all = await getAllProducts();
  const idx = all.findIndex((p) => p.id === id);
  if (idx === -1) return null;
  const updated: Product = {
    ...all[idx],
    ...patch,
    id: all[idx].id,
    createdAt: all[idx].createdAt,
    updatedAt: new Date().toISOString(),
  };
  all[idx] = updated;
  await saveAllProducts(all);
  return updated;
}

export async function deleteProduct(id: string): Promise<boolean> {
  const all = await getAllProducts();
  const filtered = all.filter((p) => p.id !== id);
  if (filtered.length === all.length) return false;
  await saveAllProducts(filtered);
  return true;
}
