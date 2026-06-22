import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "منصة تمكين للمقابلات المهنية",
  description: "منصة ذكاء اصطناعي متكاملة لتحضير المقابلات الوظيفية وتطوير السيرة الذاتية في المملكة العربية السعودية",
  keywords: "مقابلة وظيفية، سيرة ذاتية، وظائف، المملكة العربية السعودية، ذكاء اصطناعي",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Tajawal:wght@300;400;500;700;800;900&display=swap" rel="stylesheet" />
      </head>
      <body className="antialiased bg-slate-50 min-h-screen" style={{ fontFamily: "'Tajawal', sans-serif" }}>
        {children}
      </body>
    </html>
  );
}
