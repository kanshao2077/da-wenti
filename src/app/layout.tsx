import type { Metadata, Viewport } from 'next';
import { Inspector } from 'react-dev-inspector';
import './globals.css';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: '#FFFEF9',
};

export const metadata: Metadata = {
  title: {
    default: '大问题 | Curiosity Diary',
    template: '%s | 大问题',
  },
  description:
    '记录每一个好奇心，用问题点亮思考的火花。每天记录你的问题与思考，AI 助你深度探索。',
  keywords: [
    '好奇心',
    '日记',
    '思考',
    '问答',
    'AI总结',
    '记录',
    '探索',
  ],
  authors: [{ name: 'Curiosity Diary' }],
  manifest: '/manifest.json',
  icons: {
    icon: '/icon.png',
    apple: '/apple-touch-icon.png',
  },
  openGraph: {
    title: '大问题 | Curiosity Diary',
    description:
      '记录每一个好奇心，用问题点亮思考的火花。',
    type: 'website',
  },
  robots: {
    index: true,
    follow: true,
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: '大问题',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const isDev = process.env.NODE_ENV === 'development';

  return (
    <html lang="zh-CN">
      <body className={`antialiased`}>
        {isDev && <Inspector />}
        {children}
      </body>
    </html>
  );
}
