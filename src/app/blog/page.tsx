import BlogPage from "@/page-components/BlogPage";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Travel Journal & Blog | Terravo",
  description: "Read expert travel advice, packing tips, eco-stay guides, and destination spotlights.",
};

export default function Page() {
  return <BlogPage />;
}
