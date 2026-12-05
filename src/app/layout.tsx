import type { Metadata } from 'next';
import ConfigNotice from '@/components/ConfigNotice';
import OnboardingDialog from '@/components/OnboardingDialog';
import Navigation from '@/components/Navigation';
import { AuthProvider } from '@/contexts/AuthContext';
import './globals.css';

export const metadata: Metadata = {
  title: 'BijakKidz',
  description: 'Study by year, earn points, and join your teacher’s quizzes.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>
          <ConfigNotice />
          <OnboardingDialog />
          <Navigation />
          <main className="mx-auto max-w-5xl px-4 py-8">{children}</main>
        </AuthProvider>
      </body>
    </html>
  );
}
