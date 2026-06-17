import { ProductDetails } from "@/components/product-details";
import { api } from "@/lib/api";
import type { Product } from "@/lib/types";

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const data = await api<{ product: Product; reviews: Array<{ _id: string; rating: number; title?: string; comment: string; user?: { name: string } }> }>(`/products/${slug}`);
  return <ProductDetails product={data.product} reviews={data.reviews} />;
}
