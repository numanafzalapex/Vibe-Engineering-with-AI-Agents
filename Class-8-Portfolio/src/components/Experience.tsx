import { MapPin } from 'lucide-react';
import { PROFILE } from '@/data/profile';

export function Experience() {
  return (
    <section id="experience" className="section">
      <div className="container">
        <div className="section-header">
          <span className="section-eyebrow">Career Timeline</span>
          <h2 className="section-title">Experience</h2>
          <p className="section-subtitle">
            7 roles across 6 organizations — spanning Digital Transformation, Oracle APEX
            engineering, software consulting, manufacturing ERP, and academia.
          </p>
        </div>

        <div className="timeline">
          {PROFILE.experience.map((org) => (
            <article key={org.company} className="neu-card timeline-item">
              <span className="timeline-node" aria-hidden="true" />

              <div className="company-header">
                <h3 className="company-name">{org.company}</h3>
                {org.totalDuration && (
                  <span className="company-duration">{org.totalDuration} total</span>
                )}
              </div>

              <div className="roles-stack">
                {org.roles.map((role) => (
                  <div key={`${org.company}-${role.title}`} className="role-block">
                    <div className="role-top">
                      <h4 className="role-title">{role.title}</h4>
                      <span className="role-period">
                        {role.period} · {role.duration}
                      </span>
                    </div>

                    <div className="role-location">
                      <MapPin size={13} aria-hidden="true" />
                      <span>{role.location}</span>
                    </div>

                    <p className="role-overview">{role.overview}</p>

                    <ul className="role-bullets">
                      {role.highlights.map((item, idx) => (
                        <li key={idx}>
                          {'label' in item && item.label ? (
                            <>
                              <strong>{item.label}:</strong> {item.detail}
                            </>
                          ) : (
                            item.detail
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
