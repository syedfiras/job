import "./globals.css";

export const metadata = {
  title: "DocFlow",
  description: "Write and edit documents together.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
