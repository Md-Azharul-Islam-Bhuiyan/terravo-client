import Transport from '@/page-components/Transport'
import { Metadata } from 'next'

export const metadata: Metadata = {
  title: "Premium Fleet & Transport Rentals | Terravo",
  description: "Rent luxury SUVs, modern microbuses, and premium sedans with comprehensive insurance and GPS.",
};

export default function TransportPage() {
  return <Transport />
}
