import ShopPage from "@/page-components/ShopPage";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Travel Gear & Shop | Terravo",
  description: "Shop premium luggage, backpacks, travel tech, and outdoor accessories.",
};

export default function Page() {
  return <ShopPage />;
}
