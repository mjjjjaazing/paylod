import type { Metadata } from 'next';
import { GeistSans } from 'geist/font/sans';
import { GeistMono } from 'geist/font/mono';
import './globals.css';

export const metadata: Metadata = {
  title: 'PAYL\u014CD — Adversarial LLM Research Toolkit',
  description: 'The definitive interactive browser-based LLM adversarial research toolkit. Entropy heatmaps, token boundary analysis, payload fingerprinting, Unicode steganography, and 39+ transforms.',
  keywords: ['LLM', 'adversarial', 'payload', 'security', 'Unicode', 'tokenizer', 'entropy', 'steganography'],
  authors: [{ name: 'Michel Hjazeen', url: 'https://michelhjazeen.com' }],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable}`}>
      <body className="bg-[#0A0A0F] text-zinc-50 font-sans antialiased">
        {children}
      </body>
    </html>
  );
}
