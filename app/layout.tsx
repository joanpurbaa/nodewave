import type { Metadata } from 'next';
import './globals.css';
import { Providers } from '@/components/providers/providers';

export const metadata: Metadata = {
  title: 'NodeWave Project Workspace',
  description: 'Enterprise project management platform',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-full bg-[#F4F5F7] text-[#172B4D] text-sm antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
