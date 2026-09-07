import { Suspense } from 'react';
import Packages from '@/page-components/Packages';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: "Handcrafted Vacation Packages | Terravo",
  description: "Browse 50+ luxury all-inclusive vacations, eco tours, and adventure packages with transparent pricing.",
};

export default function PackagesPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white dark:bg-slate-950 flex items-center justify-center text-slate-500 font-semibold">Loading packages...</div>}>
      <Packages />
    </Suspense>
  );
}
