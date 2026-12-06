import type { Metadata } from "next";
import { Noto_Sans_Thai, Space_Grotesk } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";

const notoSansThai = Noto_Sans_Thai({
  subsets: ["thai", "latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-noto-thai",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-space-grotesk",
});

const flamesItalic = localFont({
  src: "../fonts/flames-italic-font/FlamesItalicPersonalUseBoldItalic-rgAWK.ttf",
  weight: "700",
  style: "italic",
  variable: "--font-flames",
  display: "swap",
});

export const metadata: Metadata = {
  title: "LOOPERMAN VINTAGE CLOTHING | แค็ตตาล็อกเสื้อผ้ากระสอบนำเข้า (Showcase)",
  description:
    "LOOPERMAN VINTAGE CLOTHING CO.,LTD โชว์รูมแค็ตตาล็อกเสื้อผ้ากระสอบมือสองนำเข้าเกรดคัดหัวผ้า แสดงข้อมูลและรายละเอียดกระสอบเพื่อการรับชมสินค้าเท่านั้น ไม่มีระบบซื้อขายออนไลน์",
  icons: {
    icon: "/images/logo.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="th"
      className={`${notoSansThai.variable} ${spaceGrotesk.variable} ${flamesItalic.variable}`}
    >
      <body className="min-h-screen bg-matte-orange text-[#111111] antialiased selection:bg-[#111111] selection:text-[#EE5A0B]">
        {children}
      </body>
    </html>
  );
}
