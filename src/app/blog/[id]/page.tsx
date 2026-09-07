import BlogDetailPage from "@/page-components/BlogDetailPage";
import { Metadata } from "next";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  return {
    title: `Travel Story #${id} | Terravo Blog`,
    description: "Read detailed travel insights, eco-stay guides, and destination stories on Terravo.",
  };
}

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <BlogDetailPage postId={id} />;
}
