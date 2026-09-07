import PackageDetailPage from "@/page-components/PackageDetailPage";
import { Metadata } from "next";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  return {
    title: `Package #${id} | Terravo`,
    description: "View travel package details, pricing, and amenities on Terravo.",
  };
}

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <PackageDetailPage packageId={id} />;
}
