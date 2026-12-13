"use client";

import { type ReactNode, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { ArrowUpRight, ScanEye } from "lucide-react";

type DockNavItem = {
  href: string;
  label: string;
};

type HeaderNavPillProps = {
  isLoggedIn?: boolean;
  isAdmin?: boolean;
  sosSlot?: ReactNode;
  actionsSlot?: ReactNode;
};

export function HeaderNavPill({
  isLoggedIn = false,
  isAdmin = false,
  sosSlot,
  actionsSlot,
}: HeaderNavPillProps) {
  const pathname = usePathname();
  const { setTheme, theme } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const close = useCallback(() => setIsOpen(false), []);

  // Close drawer on route change
  useEffect(() => {
    const id = requestAnimationFrame(close);
    return () => cancelAnimationFrame(id);
  }, [pathname, close]);

  // The blue cover changes to a paper masthead on scroll.
  useEffect(() => {
    if (pathname !== "/") return;
    const onScroll = () => setIsScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);


  useEffect(() => {
    if (!isOpen) return;
    const previous = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => { document.documentElement.style.overflow = previous; };
  }, [isOpen]);

  // Escape key closes drawer
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, close]);

  const handleLogout = async () => {
    close();
    const { logoutAction } = await import("@/server/auth-actions");
    await logoutAction();
    window.location.href = "/";
  };

  const navItems: DockNavItem[] = [
    {
      href: "/issues",
      label: "Public Square",
    },
    {
      href: "/civic-score",
      label: "Civic Score",
    },
    {
      href: "/report",
      label: "Report an Issue",
    },
    ...(isLoggedIn
      ? [
          {
            href: "/profile",
            label: "Profile & SOS",
          },
        ]
      : [
          {
            href: "/login",
            label: "Sign In",
          },
          {
            href: "/create-account",
            label: "Create Account",
          },
        ]),
    ...(isAdmin
      ? [
          {
            href: "/admin",
            label: "Admin Portal",
          },
        ]
      : []),
  ];

  return (
    <header className="journal-nav" data-paper={pathname !== "/" || isScrolled || isOpen}>
      <Link href="/" className="journal-brand" onClick={close}>
        <ScanEye size={32} strokeWidth={2.1} /> CivicLens
      </Link>
      <nav aria-label="Main" className="journal-links">
        <Link href="/#how" onClick={close}>How it works</Link>
        <Link href="/issues" aria-current={pathname.startsWith("/issues") ? "page" : undefined}>Public Square</Link>
        <Link href="/civic-score" aria-current={pathname === "/civic-score" ? "page" : undefined}>Civic Score</Link>
        <Link href={isLoggedIn ? "/profile" : "/#rewards"}>{isLoggedIn ? "Profile" : "Rewards"}</Link>
      </nav>
      <div className="journal-tools">
        {sosSlot}
        {!isLoggedIn && <Link className="desk-login" href="/login">Log in</Link>}
        <div className={isLoggedIn ? "member" : "join"}>{actionsSlot}</div>
        <button className="journal-toggle" aria-controls="journal-menu" aria-expanded={isOpen}
          aria-label={isOpen ? "Close menu" : "Open menu"} onClick={() => setIsOpen(!isOpen)}>
          <span /><span />
        </button>
      </div>
      {isOpen && <button aria-label="Dismiss menu" className="journal-shade" onClick={close} />}
      <nav aria-label="All pages" id="journal-menu" inert={!isOpen}>
        <Link href="/#how" onClick={close}>How it works <ArrowUpRight /></Link>
        <Link href="/#rewards" onClick={close}>Rewards <ArrowUpRight /></Link>
        {navItems.map(item => <Link key={item.href} href={item.href} onClick={close}>
          {item.label} <ArrowUpRight />
        </Link>)}
        {isLoggedIn && <button onClick={handleLogout}>Log out</button>}
        <div>App theme {["light","dark","system"].map(t =>
          <button key={t} aria-pressed={mounted && theme === t} onClick={() => setTheme(t)}>{t}</button>
        )}</div>
      </nav>
    </header>
  );
}
