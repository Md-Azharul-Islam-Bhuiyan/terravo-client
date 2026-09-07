import ShopDetailPage from "@/page-components/ShopDetailPage";
import { Metadata } from "next";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  return {
    title: `Product #${id} | Terravo Shop`,
    description: "View product details, pricing, and features on Terravo Shop.",
  };
}

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ShopDetailPage productId={id} />;
}
