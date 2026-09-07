import TransportDetailPage from "@/page-components/TransportDetailPage";
import { Metadata } from "next";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  return {
    title: `Vehicle #${id} | Terravo Transport`,
    description: "View vehicle details, pricing, and features on Terravo.",
  };
}

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <TransportDetailPage transportId={id} />;
}
