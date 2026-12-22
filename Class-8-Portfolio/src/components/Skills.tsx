import { BarChart3, Bot, Database, Globe } from 'lucide-react';
import { PROFILE } from '@/data/profile';

const SKILL_ICONS: Record<string, typeof Database> = {
  'core-erp': Database,
  'web-integration': Globe,
  'ai-engineering': Bot,
  'delivery-analytics': BarChart3,
};

export function Skills() {
  return (
    <section id="skills" className="section">
      <div className="container">
        <div className="section-header">
          <span className="section-eyebrow">Technical Stack</span>
          <h2 className="section-title">Skills &amp; Capabilities</h2>
          <p className="section-subtitle">
            Grounded across Oracle enterprise platforms, modern web integration, Agentic AI
            engineering, and end-to-end delivery.
          </p>
        </div>

        <div className="skills-grid">
          {PROFILE.skillGroups.map((group) => {
            const Icon = SKILL_ICONS[group.id] ?? Database;
            return (
              <article key={group.id} className="neu-card skill-card">
                <div className="skill-card-head">
                  <div className="skill-card-icon" aria-hidden="true">
                    <Icon size={20} />
                  </div>
                  <h3 className="skill-card-title">{group.title}</h3>
                </div>
                <p className="skill-card-desc">{group.description}</p>
                <div className="tag-row">
                  {group.skills.map((skill) => (
                    <span key={skill} className="neu-pill skill-pill">
                      {skill}
                    </span>
                  ))}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
