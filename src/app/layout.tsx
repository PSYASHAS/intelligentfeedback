import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Mistake-to-Mastery: AI-Resilient Coding Assessment Platform with Automated Formative Feedback',
  description: 'Next-generation programming assessment with process telemetry, Socratic Viva Voce defense, and multi-tiered intelligent feedback.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-slate-950 text-slate-100 antialiased selection:bg-indigo-500/30 selection:text-indigo-200">
        {children}
      </body>
    </html>
  );
}
