'use client';

import { ArrowDownRight, Linkedin, Mail, MapPin, MessageSquareText, Sparkles } from 'lucide-react';
import { PROFILE } from '@/data/profile';

interface HeroProps {
  onOpenChat: () => void;
}

export function Hero({ onOpenChat }: HeroProps) {
  const { identity, highlights, topSkills } = PROFILE;

  return (
    <section id="top" className="hero">
      <div className="container hero-grid">
        <div>
          <div className="hero-badges">
            <span className="neu-pill">
              <span className="status-dot" aria-hidden="true" />
              {identity.availability}
            </span>
            <span className="neu-pill">
              <MapPin size={14} aria-hidden="true" />
              {identity.location}
            </span>
          </div>

          <h1 className="hero-name">
            {identity.name.split(' ')[0]}{' '}
            <span className="hero-name-accent">{identity.name.split(' ')[1]}</span>
          </h1>

          <p className="hero-headline">{identity.headline}</p>

          <p className="hero-description">
            Specializing in Oracle APEX, JavaScript, RESTful APIs, ERP modernization, IoT
            integration, and AI-powered workflows — turning complex enterprise requirements into
            scalable, maintainable systems.
          </p>

          <div className="hero-ctas">
            <a href="#projects" className="neu-btn neu-btn-primary">
              <span>View Projects</span>
              <ArrowDownRight size={18} aria-hidden="true" />
            </a>

            <button type="button" onClick={onOpenChat} className="neu-btn">
              <MessageSquareText size={17} aria-hidden="true" />
              <span>Ask My AI Assistant</span>
            </button>
          </div>

          <div className="hero-socials">
            <a
              href={identity.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="neu-icon-btn"
              aria-label="LinkedIn profile"
              title="LinkedIn"
            >
              <Linkedin size={18} aria-hidden="true" />
            </a>
            <a
              href={identity.emailHref}
              className="neu-icon-btn"
              aria-label="Send email to Numan Afzal"
              title={identity.email}
            >
              <Mail size={18} aria-hidden="true" />
            </a>
          </div>
        </div>

        <aside className="neu-card hero-highlights" aria-label="Verified impact highlights">
          <div className="highlights-header">
            <span className="highlights-title">Impact Highlights</span>
            <span className="neu-pill neu-pill-accent">
              <Sparkles size={13} aria-hidden="true" />
              Verified Profile
            </span>
          </div>

          <div className="highlights-grid">
            {highlights.map((item) => (
              <div key={item.label} className="neu-inset-sm highlight-stat">
                <div className="highlight-value">{item.value}</div>
                <div className="highlight-label">{item.label}</div>
                <div className="highlight-detail">{item.detail}</div>
              </div>
            ))}
          </div>

          <div className="highlights-top-skills">
            <div className="highlights-top-label">Top Focus Areas</div>
            <div className="tag-row">
              {topSkills.map((skill) => (
                <span key={skill} className="neu-pill" style={{ fontSize: '0.78rem', padding: '0.32rem 0.78rem' }}>
                  {skill}
                </span>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}
