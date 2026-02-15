import { PayloadWorkshop } from '@/components/PayloadWorkshop';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';

export default function Home() {
  return (
    <div className="min-h-screen bg-[var(--background)]">
      <SiteHeader />
      <div className="max-w-5xl mx-auto px-6 py-12">
        <ErrorBoundary>
          <PayloadWorkshop />
        </ErrorBoundary>
      </div>
      <SiteFooter />
    </div>
  );
}
