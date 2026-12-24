import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Zuko Zound — AI music studio",
  description: "Create AI songs and organise them into singles, EPs and albums.",
};
export const viewport: Viewport = { themeColor: "#14110f" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header>
          <Link href="/" className="brand">zuko<b>zound</b></Link>
          <nav>
            <Link href="/about">About</Link>
            <Link href="/studio">Studio</Link>
            <Link href="/auth/login">Log in</Link>
          </nav>
        </header>
        {children}
        <footer>
          <Link href="/faq">FAQ</Link><Link href="/terms">Terms</Link>
          <Link href="/privacy">Privacy</Link><Link href="/contact">Contact</Link>
          <span>© {new Date().getFullYear()} Zuko Zound</span>
        </footer>
      </body>
    </html>
  );
}
