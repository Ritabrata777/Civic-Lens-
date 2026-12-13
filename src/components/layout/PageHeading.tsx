import type { ReactNode } from 'react';

export function PageHeading({ title, description, label, children }: {
  title: string; description: string; label?: string; children?: ReactNode;
}) {
  return (
    <header className="book-heading">
      {label && <span>{label}</span>}
      <h1>{title}</h1>
      <p>{description}</p>
      {children}
    </header>
  );
}
