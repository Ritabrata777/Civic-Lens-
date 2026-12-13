'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight, ChartNoAxesColumn, Camera, ChevronLeft, ChevronRight,
  CircleUserRound, House, MapPin, PanelLeft, ScanEye, Users, Wallet,
} from 'lucide-react';

const tasks = [
  ['Report an issue', '/report', 1],
  ['Visit Public Square', '/issues', 0],
  ['Track my reports', '/profile', 2],
] as const;

function Dashboard() {
  return (
    <div className="desk-home">
      <h2>How’s your neighbourhood?</h2>
      <form action="/civic-score" className="pin-form">
        <label><MapPin /> <input aria-label="Six-digit PIN code" name="pin" inputMode="numeric"
          pattern="[1-9][0-9]{5}" maxLength={6} required title="Enter a six-digit Indian PIN code"
          placeholder="Enter your PIN code" /></label>
        <div><span>Explore local reports and repairs</span><button>Check Civic Score <ArrowUpRight /></button></div>
      </form>
      <div className="task-shelf">
        <div>Get involved <Link href="#how">How it works <ArrowUpRight /></Link></div>
        <div className="task-grid">
          {tasks.map(([label, href, image]) => (
            <Link href={href} key={label}>
              <span>{label}<ArrowUpRight /></span>
              <Image src={'/street-' + image + '.webp'} alt="" width={586} height={887} priority unoptimized />
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

function ProductWindow({ detail }: { detail: boolean }) {
  return (
    <div className="product-window">
      <div className="desk-bar">
        <i aria-hidden="true" /><PanelLeft />
        <a href="#top" aria-label="Back to overview"><ChevronLeft /></a>
        <a href="#how" aria-label="Go to guide"><ChevronRight /></a>
        <span>CivicLens</span>
        <Link href="/profile" aria-label="Profile"><CircleUserRound /></Link>
      </div>
      <div className="desk-body">
        <nav aria-label="Citizen dashboard">
          <a href="#top" aria-current={!detail ? 'location' : undefined}><House />Overview</a>
          <Link href="/report" aria-current={detail ? 'location' : undefined}><Camera />Report an issue</Link>
          <Link href="/civic-score"><ChartNoAxesColumn />Civic Score</Link>
          <small>Community</small>
          <Link href="/issues"><Users />Public Square</Link>
          <Link href="/profile"><CircleUserRound />My profile</Link>
          <a href="#rewards"><Wallet />Rewards</a>
        </nav>
        {detail ? (
          <div className="desk-detail">
            <div>
              <h2>Report an issue</h2>
              <Image src="/street-1.webp" width={586} height={887} alt="A resident photographing a damaged pavement" unoptimized />
            </div>
            <div>
              <ScanEye />
              <h3>What to include</h3>
              <p>A clear photo of the issue</p><p>The location on the map</p><p>A short description</p>
              <Link href="/report">Start a report <ArrowUpRight /></Link>
            </div>
          </div>
        ) : <Dashboard />}
      </div>
    </div>
  );
}

export function LandingHero() {
  const stage = useRef<HTMLElement>(null);
  const [detail, setDetail] = useState(false);
  useEffect(() => {
    const el = stage.current!;
    const media = matchMedia('(min-width: 761px) and (prefers-reduced-motion: no-preference)');
    let frame = 0;
    let showing = false;
    function update() {
      frame = 0;
      const box = el.getBoundingClientRect();
      const p = media.matches ? Math.min(1, Math.max(0, -box.top / Math.max(1, box.height - innerHeight))) : 0;
      el.style.setProperty('--lift', String(Math.min(1, p * 1.95)));
      const next = p > .55 && !el.querySelector('.desk-home:focus-within');
      if (next !== showing) {
        showing = next;
        setDetail(next);
      }
    }
    function schedule() { if (!frame) frame = requestAnimationFrame(update); }
    update();
    window.addEventListener('scroll', schedule, {passive:true});
    window.addEventListener('resize', schedule);
    media.addEventListener('change', schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      media.removeEventListener('change', schedule);
    };
  }, []);
  return (
    <section ref={stage} className="notebook" aria-labelledby="cover-title">
      <div className="book-frame">
        <div className="book-art" aria-hidden="true" />
        <svg className="pencil" viewBox="0 0 1280 720" fill="none" aria-hidden="true" preserveAspectRatio="none">
          <path d="M-30 130Q155 38 319 135T28 203Q-63 182 -12 152M780 -10 Q970 281 1049 226T1330 94M-12 590Q125 307 338 337M1005 329Q1186 329 1300 520" />
          <path d="M-34 132Q158 44 321 134T28 206M781 -8 Q972 276 1051 223T1332 95" strokeWidth="1" />
        </svg>
        <h1 id="cover-title"><span>One place to report local</span> <span>issues, support neighbours</span> <span>and track repairs.</span></h1>
        <div className="window-lift"><ProductWindow detail={detail} /></div>
      </div>
    </section>
  );
}
