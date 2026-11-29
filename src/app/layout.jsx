import './globals.css';
import PWARegister from '../components/PWARegister';

export const metadata = {
  title: 'Lanka A/L Study Planner — Bio & Maths Offline PWA',
  description: 'Offline-first Sri Lankan G.C.E. A/L Bio & Combined Maths Study Planner with Trilingual UI, Past Paper Tracker & Gemini Pro AI Tutor.',
  manifest: '/manifest.json',
  themeColor: '#4f46e5',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'A/L Planner'
  }
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="apple-mobile-web-app-title" content="A/L Planner" />
        <link rel="apple-touch-icon" href="/icon-192.svg" />
        <link rel="manifest" href="/manifest.json" />
      </head>
      <body>
        <PWARegister />
        {children}
      </body>
    </html>
  );
}
