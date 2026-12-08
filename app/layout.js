import './globals.css';

export const metadata = {
  title: 'Coba Dulu, Baru Beli — Virtual Fitting Room',
  description:
    'Try on clothes virtually before you buy. Upload your photo, pick an outfit, and see it on you with Clothsy AI. HackTheFashion Global 26, Try-On Commerce track.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
