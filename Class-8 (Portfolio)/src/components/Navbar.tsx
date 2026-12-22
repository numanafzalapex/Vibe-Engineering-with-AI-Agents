'use client';

import { useEffect, useState } from 'react';
import { Menu, MessageSquareText, X } from 'lucide-react';
import { PROFILE } from '@/data/profile';
import { ThemeToggle } from './ThemeToggle';

const NAV_ITEMS = [
  { href: '#about', label: 'About' },
  { href: '#skills', label: 'Skills' },
  { href: '#projects', label: 'Projects' },
  { href: '#experience', label: 'Experience' },
  { href: '#certifications', label: 'Certifications' },
  { href: '#contact', label: 'Contact' },
] as const;

interface NavbarProps {
  onOpenChat: () => void;
}

export function Navbar({ onOpenChat }: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <a href="#top" className="brand-link" aria-label={`${PROFILE.identity.name} home`}>
          <span className="brand-monogram" aria-hidden="true">
            {PROFILE.identity.initials}
          </span>
          <span>{PROFILE.identity.name}</span>
        </a>

        <nav aria-label="Primary navigation">
          <ul className="nav-links">
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <a href={item.href} className="nav-link">
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="nav-actions">
          <ThemeToggle />

          <button
            type="button"
            onClick={onOpenChat}
            className="neu-btn neu-btn-sm neu-btn-primary nav-ask-desktop"
          >
            <MessageSquareText size={16} aria-hidden="true" />
            <span>Ask AI</span>
          </button>

          <button
            type="button"
            className="neu-icon-btn mobile-menu-btn"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-panel"
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            {menuOpen ? <X size={19} aria-hidden="true" /> : <Menu size={19} aria-hidden="true" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div id="mobile-nav-panel" className="mobile-nav-panel">
          <nav aria-label="Mobile navigation">
            <ul className="mobile-nav-list">
              {NAV_ITEMS.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    className="mobile-nav-link"
                    onClick={() => setMenuOpen(false)}
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
            <button
              type="button"
              className="neu-btn neu-btn-primary"
              style={{ width: '100%' }}
              onClick={() => {
                setMenuOpen(false);
                onOpenChat();
              }}
            >
              <MessageSquareText size={17} aria-hidden="true" />
              <span>Ask My AI Assistant</span>
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
