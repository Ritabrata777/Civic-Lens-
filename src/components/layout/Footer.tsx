import Link from 'next/link';
import { ScanEye } from 'lucide-react';

export function Footer() {
  return (
    <footer className="site-foot">
      <Link href="/" className="journal-brand"><ScanEye /> CivicLens</Link>
      <nav aria-label="Footer">
        <Link href="/issues">Public Square</Link>
        <Link href="/report">Report an issue</Link>
        <Link href="/civic-score">Civic Score</Link>
      </nav>
      <small>&copy; {new Date().getFullYear()} CivicLens</small>
    </footer>
  );
}
