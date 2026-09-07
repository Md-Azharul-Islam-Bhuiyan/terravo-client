import AboutPage from "@/page-components/AboutPage";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "About Us | Terravo - Sustainable Luxury Travel",
  description: "Learn about Terravo's mission to offer eco-friendly, luxury travel packages across 50+ countries worldwide.",
};

export default function Page() {
  return <AboutPage />;
}
