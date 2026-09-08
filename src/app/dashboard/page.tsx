import { Suspense } from 'react';
import DashboardPageContent from './DashboardClient';

export default function Page() {
  return (
    <Suspense>
      <DashboardPageContent />
    </Suspense>
  );
}
