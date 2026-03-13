'use client';

import { Sidebar } from '@/components/Layout/Sidebar';
import { TopBar } from '@/components/Layout/TopBar';
import { PreviewPanel } from '@/components/Preview/PreviewPanel';
import { ControlPanel } from '@/components/Layout/ControlPanel';

export default function Home() {
  return (
    <main className="flex h-screen w-full overflow-hidden bg-[var(--background)]">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <TopBar />
        <div className="flex-1 flex overflow-hidden">
          <PreviewPanel />
          <ControlPanel />
        </div>
      </div>
    </main>
  );
}
