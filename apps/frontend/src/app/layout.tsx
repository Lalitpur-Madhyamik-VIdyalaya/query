import type { Metadata } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import { AuthProvider } from '../features/auth/AuthContext';
import '../index.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'QUERY — Every answer starts with a query.',
  description:
    'DATA BUREAU Forensic SQL Terminal. Investigate The Lost Database through real SQL queries.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`dark ${inter.variable} ${jetbrainsMono.variable}`}>
      <body className="bg-[#090B10] text-[#F1F3F8] antialiased selection:bg-[#7895FF]/30 selection:text-[#F1F3F8] font-sans">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
