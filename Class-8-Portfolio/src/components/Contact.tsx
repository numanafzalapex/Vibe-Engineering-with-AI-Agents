'use client';

import { useState } from 'react';
import { Check, Copy, ExternalLink, Linkedin, Mail, MapPin, MessageSquareText, Phone } from 'lucide-react';
import { PROFILE } from '@/data/profile';

interface ContactProps {
  onOpenChat: () => void;
}

export function Contact({ onOpenChat }: ContactProps) {
  const [copied, setCopied] = useState(false);
  const { identity } = PROFILE;

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(identity.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback: select via mailto hint if clipboard permission is blocked
      window.location.href = identity.emailHref;
    }
  };

  return (
    <section id="contact" className="section">
      <div className="container">
        <div className="section-header">
          <span className="section-eyebrow">Contact</span>
          <h2 className="section-title">Let&apos;s Connect</h2>
          <p className="section-subtitle">{identity.ctaLine}</p>
        </div>

        <div className="contact-grid">
          <div className="neu-card contact-card">
            <div className="contact-icon" aria-hidden="true">
              <Mail size={20} />
            </div>
            <div className="contact-info">
              <div className="contact-label">Email</div>
              <a href={identity.emailHref} className="contact-value">
                {identity.email}
              </a>
            </div>
            <button
              type="button"
              onClick={handleCopyEmail}
              className="neu-icon-btn neu-icon-btn-sm"
              aria-label={copied ? 'Email address copied' : 'Copy email address'}
              title={copied ? 'Copied!' : 'Copy email'}
            >
              {copied ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
            </button>
          </div>

          <div className="neu-card contact-card">
            <div className="contact-icon" aria-hidden="true">
              <Linkedin size={20} />
            </div>
            <div className="contact-info">
              <div className="contact-label">LinkedIn</div>
              <a
                href={identity.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="contact-value"
              >
                {identity.linkedinDisplay}
              </a>
            </div>
            <a
              href={identity.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="neu-icon-btn neu-icon-btn-sm"
              aria-label="Open LinkedIn profile in new tab"
            >
              <ExternalLink size={15} aria-hidden="true" />
            </a>
          </div>

          <div className="neu-card contact-card">
            <div className="contact-icon" aria-hidden="true">
              <Phone size={20} />
            </div>
            <div className="contact-info">
              <div className="contact-label">Phone (Mobile)</div>
              <a href={identity.phoneHref} className="contact-value">
                {identity.phone}
              </a>
            </div>
          </div>

          <div className="neu-card contact-card">
            <div className="contact-icon" aria-hidden="true">
              <MapPin size={20} />
            </div>
            <div className="contact-info">
              <div className="contact-label">Location</div>
              <div className="contact-value">{identity.city}</div>
            </div>
          </div>
        </div>

        <div className="neu-card contact-banner">
          <p>
            Have a quick question about Numan&apos;s Oracle APEX architecture, AI &amp; RAG
            workflows, or experience? Ask the interactive AI portfolio assistant or send an email
            directly.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
            <button type="button" onClick={onOpenChat} className="neu-btn neu-btn-primary">
              <MessageSquareText size={17} aria-hidden="true" />
              <span>Chat with AI Assistant</span>
            </button>
            <a href={identity.emailHref} className="neu-btn">
              <Mail size={17} aria-hidden="true" />
              <span>Email Numan</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
