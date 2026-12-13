import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';

export function Action({ href, children, primary = false }: {
  href: string; children: string; primary?: boolean;
}) {
  return <Link href={href} className={primary ? 'edition-button' : 'edition-link'}>
    {children} <ArrowUpRight size={18} />
  </Link>;
}

export function Words({ text }: { text: string }) {
  return text.split(' ').map((word, i) => (
    <span className="word-mask" key={i}><span style={{ animationDelay: (90 * i) + 'ms' }}>{word}</span>{' '}</span>
  ));
}
