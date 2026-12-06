import { Navbar } from "@/components/Navbar";
import { ShowcaseClient } from "@/components/ShowcaseClient";
import { getVisibleProducts } from "@/lib/products-store";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const products = await getVisibleProducts();

  return (
    <>
      <Navbar />
      <ShowcaseClient initialProducts={products} />
    </>
  );
}
