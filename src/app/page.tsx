import Image from 'next/image';
import Link from 'next/link';
import { ArrowUp, ScanEye } from 'lucide-react';
import { LandingHero } from '@/components/home/LandingHero';
import { ScrollStory } from '@/components/home/ScrollStory';
import { Action, Words } from '@/components/home/Edition';
import {
  MATIC_PER_REWARD_CLAIM, POINTS_PER_RESOLUTION,
  POINTS_PER_REWARD_CLAIM, SOS_HELP_REWARD_POINTS,
} from '@/lib/rewards';


const steps = [
  ['Pin the problem.', 'Photograph a pothole or a broken streetlight. Mark the spot on the map and describe what you saw.', '/report', 'Report an issue', 1],
  ['Bring in neighbours.', 'Check Public Square for reports on your street. If someone has already flagged the issue, add your upvote.', '/issues', 'Open Public Square', 0],
  ['See the repair.', 'Track the status in your profile. When the work is complete, compare the repair photo with your original report.', '/profile', 'Track my reports', 2],
] as const;

function FieldGuide() {
  return (
    <section id="how" className="field-guide" aria-labelledby="guide-title">
      <div className="guide-heading" data-enter>
        <div className="edition-label">01 / How it works</div>
        <h2 id="guide-title"><Words text="From photo" /><br /><em>to fix.</em></h2>
        <nav aria-label="Reporting steps" className="step-links">
          {['Report', 'Support', 'Track'].map((label, i) => (
            <a key={label} href={'#step-' + i}><span>0{i+1}</span>{label}</a>
          ))}
        </nav>
      </div>
      <div className="guide-list">
        {steps.map(([title, detail, href, action, photo], index) => (
          <article key={href} id={'step-' + index} data-enter>
            <div className="guide-photo">
              <Image src={'/street-' + photo + '.webp'} alt="" width={586} height={887} sizes="(max-width: 760px) 90vw, 44vw" />
              <span>0{index + 1}</span>
            </div>
            <h3>{title}</h3><p>{detail}</p>
            <Action href={href}>{action}</Action>
          </article>
        ))}
      </div>
    </section>
  );
}

function EditionFooter() {
  return (
    <footer className="edition-footer">
      <nav aria-label="Footer">
        <Link href="/issues">Public Square</Link><Link href="/report">Report an issue</Link>
        <Link href="/civic-score">Civic Score</Link>
        <a href="#top">Back to top <ArrowUp size={16} /></a>
      </nav>
      <div aria-hidden="true"><ScanEye strokeWidth={1.4} />CivicLens</div>
      <small>© {new Date().getFullYear()} CivicLens</small>
    </footer>
  );
}

export default function WelcomePage() {
  return (
    <ScrollStory>
      <div className="edition-progress" aria-hidden="true" />
      <LandingHero />
      <section className="torn-page" data-enter>
        <h2><Words text="Your street." /><br /><Words text="Your voice." /></h2>
        <Action href="/report" primary>Report an issue</Action>
      </section>
      <FieldGuide />
      <section className="edition-score" data-enter>
        <Image src="/riverfront.webp" alt="" fill sizes="100vw" />
        <div>
          <div className="edition-label">02 / Civic Score</div>
          <h2><Words text="How’s your" /><br /><em>neighbourhood?</em></h2>
          <p>Enter your PIN code to see local reports, resolved issues and the people helping nearby.</p>
          <Action primary href="/civic-score">Check Civic Score</Action>
        </div>
      </section>
      <section id="rewards" className="edition-rewards" data-enter>
        <div>
          <div className="edition-label">03 / Community rewards</div>
          <h2><Words text="Earn points" /><br /><em>for helping.</em></h2>
          <Action primary href="/create-account">Create an account</Action>
        </div>
        <dl>
          <div><dt>Your report is resolved</dt><dd>+{POINTS_PER_RESOLUTION} points</dd></div>
          <div><dt>You help with a nearby SOS</dt><dd>+{SOS_HELP_REWARD_POINTS} points</dd></div>
          <div><dt>Redeem {POINTS_PER_REWARD_CLAIM} points</dt><dd>{MATIC_PER_REWARD_CLAIM} MATIC</dd></div>
        </dl>
      </section>
      <EditionFooter />
    </ScrollStory>
  );
}
