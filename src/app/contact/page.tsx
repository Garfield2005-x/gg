import { Navbar } from "@/components/Navbar";
import { ContactClient } from "@/components/ContactClient";
import { getContactInfo } from "@/lib/contact-store";

export const dynamic = "force-dynamic";

export default async function ContactPage() {
  const contact = await getContactInfo();

  return (
    <>
      <Navbar />
      <ContactClient contact={contact} />
    </>
  );
}
