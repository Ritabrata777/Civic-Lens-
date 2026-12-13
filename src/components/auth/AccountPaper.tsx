import type { ReactNode } from 'react';

export function AccountArt() {
  return (
    <aside className="account-art" aria-hidden="true">
      <div>Your city,<br /><span>in focus.
        <svg viewBox="0 0 360 35" fill="none">
          <path d="M5 27 Q155 -9 352 13 Q170 10 69 30" stroke="#ffdc38" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span></div>
    </aside>
  );
}

export function AccountPaper({ title, subtitle, registration, children }: {
  title: string; subtitle: string; registration?: boolean; children: ReactNode;
}) {
  return (
    <section className={registration ? 'account-page enrollment' : 'account-page'}>
      <div className="account-paper">
        <header>
          <h1>{title}</h1>
          <p>{subtitle}</p>
        </header>
        {children}
      </div>
      <AccountArt />
    </section>
  );
}
