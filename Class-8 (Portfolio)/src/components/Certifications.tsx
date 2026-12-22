import { Award } from 'lucide-react';
import { PROFILE } from '@/data/profile';

export function Certifications() {
  return (
    <section id="certifications" className="section">
      <div className="container">
        <div className="section-header">
          <span className="section-eyebrow">Credentials</span>
          <h2 className="section-title">Certifications &amp; Education</h2>
          <p className="section-subtitle">
            Continuous learning across analytics, AI agents, modern coding workflows, algorithms,
            and foundational computer science.
          </p>
        </div>

        <div className="certs-grid">
          {PROFILE.certifications.map((cert) => (
            <article key={cert.title} className="neu-card cert-card">
              <div className="cert-icon" aria-hidden="true">
                <Award size={21} />
              </div>
              <div>
                <div className="cert-category">{cert.category}</div>
                <h3 className="cert-title">{cert.title}</h3>
              </div>
            </article>
          ))}
        </div>

        <article className="neu-card education-card" aria-label="Education">
          <div className="education-icon" aria-hidden="true">
            <span className="mono" style={{ fontWeight: 700, fontSize: '1.05rem' }}>
              BS
            </span>
          </div>
          <div className="education-body">
            <h3 className="education-degree">{PROFILE.education.degree}</h3>
            <p className="education-school">
              {PROFILE.education.institution} · {PROFILE.education.location}
            </p>
          </div>
          <span className="education-meta">{PROFILE.education.period}</span>
        </article>
      </div>
    </section>
  );
}
