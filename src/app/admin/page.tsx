import { Navbar } from "@/components/Navbar";
import { AdminClient } from "@/components/AdminClient";
import { isAdminAuthenticated } from "@/lib/auth";
import {
  getAllProducts,
  isPersistentStorageConfigured,
} from "@/lib/products-store";
import { getContactInfo } from "@/lib/contact-store";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const authenticated = await isAdminAuthenticated();
  const [products, contact] = authenticated
    ? await Promise.all([getAllProducts(), getContactInfo()])
    : [[], await getContactInfo()];

  return (
    <>
      <Navbar />
      <AdminClient
        initialAuthenticated={authenticated}
        initialProducts={products}
        initialContact={contact}
        persistentStorage={isPersistentStorageConfigured()}
      />
    </>
  );
}
