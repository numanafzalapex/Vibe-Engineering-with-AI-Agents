import { BookOpen, Cpu, Layers, Workflow } from 'lucide-react';
import { PROFILE } from '@/data/profile';

const PILLAR_ICONS = [Layers, Workflow, Cpu, BookOpen];

export function About() {
  return (
    <section id="about" className="section">
      <div className="container">
        <div className="section-header">
          <span className="section-eyebrow">About</span>
          <h2 className="section-title">Bridging Enterprise ERP &amp; Modern AI Workflows</h2>
          <p className="section-subtitle">
            Architecting scalable, user-centric systems across HR, learning, manufacturing
            planning, service delivery, and AI-assisted knowledge management.
          </p>
        </div>

        <div className="about-grid">
          <div className="neu-card about-summary">
            {PROFILE.summary.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
            <blockquote className="about-cta-quote">{PROFILE.identity.ctaLine}</blockquote>
          </div>

          <div className="pillars-grid">
            {PROFILE.pillars.map((pillar, index) => {
              const Icon = PILLAR_ICONS[index % PILLAR_ICONS.length];
              return (
                <article key={pillar.title} className="neu-card pillar-card">
                  <div className="pillar-icon" aria-hidden="true">
                    <Icon size={20} />
                  </div>
                  <h3 className="pillar-title">{pillar.title}</h3>
                  <p className="pillar-desc">{pillar.description}</p>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
