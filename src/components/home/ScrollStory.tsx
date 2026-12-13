'use client';

import { useEffect, useRef, type ReactNode } from 'react';

export function ScrollStory({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const page = root.current!;
    const motion = matchMedia('(prefers-reduced-motion: no-preference)');
    const pointer = matchMedia('(hover:hover) and (pointer:fine)');
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -6% 0px' });
    page.querySelectorAll('[data-enter]').forEach(el => observer.observe(el));
    page.classList.add('observing');

    const links = page.querySelectorAll('.step-links a');
    const steps = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        links.forEach(link => {
          if (link.getAttribute('href') === '#' + entry.target.id) link.setAttribute('aria-current', 'step');
          else link.removeAttribute('aria-current');
        });
      }
    }, { rootMargin: '-28% 0px -44% 0px' });
    page.querySelectorAll('.guide-list article').forEach(el => steps.observe(el));

    const buttons = page.querySelectorAll<HTMLElement>('.edition-button');
    function pull(event: PointerEvent) {
      if (!motion.matches || !pointer.matches) return;
      const el = event.currentTarget as HTMLElement;
      const box = el.getBoundingClientRect();
      el.style.translate = (event.clientX - box.x - box.width/2)*0.08 + 'px ' +
        (event.clientY - box.y - box.height/2)*0.15 + 'px';
    }
    function reset(event: PointerEvent) {
      (event.currentTarget as HTMLElement).style.translate = '';
    }
    buttons.forEach(el => {
      el.addEventListener('pointermove', pull);
      el.addEventListener('pointerleave', reset);
    });
    return () => {
      observer.disconnect();
      steps.disconnect();
      page.classList.remove('observing');
      buttons.forEach(el => {
        el.removeEventListener('pointermove', pull);
        el.removeEventListener('pointerleave', reset);
      });
    };
  }, []);
  return <div className="civic-home" id="top" ref={root}>{children}</div>;
}
