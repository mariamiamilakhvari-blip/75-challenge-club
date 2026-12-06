import { type ReactNode } from 'react';

import { Footer } from '@/shared/components/layout/footer';
import { Header } from '@/shared/components/layout/header';

export const LegalPageShell = ({ children }: { children: ReactNode }) => (
  <div className="flex min-h-screen flex-col bg-background text-foreground">
    <Header />
    <main className="mx-auto w-full max-w-md flex-1 px-4 pb-8 pt-4">{children}</main>
    <Footer />
  </div>
);
