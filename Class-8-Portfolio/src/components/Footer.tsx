import { ArrowUp } from 'lucide-react';
import { PROFILE } from '@/data/profile';

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="container footer-inner">
        <p className="footer-copy">
          &copy; {year} {PROFILE.identity.name}. Grounded in verified profile data.
        </p>

        <div className="footer-links">
          <a href="#about">About</a>
          <a href="#skills">Skills</a>
          <a href="#projects">Projects</a>
          <a href="#experience">Experience</a>
          <a href="#contact">Contact</a>
          <a
            href="#top"
            className="neu-icon-btn neu-icon-btn-sm"
            aria-label="Back to top"
            title="Back to top"
          >
            <ArrowUp size={15} aria-hidden="true" />
          </a>
        </div>
      </div>
    </footer>
  );
}
