'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, X } from 'lucide-react';
import { PROFILE, type ProfileProject } from '@/data/profile';

type FilterCategory = (typeof PROFILE.projectCategories)[number];

export function Projects() {
  const [activeCategory, setActiveCategory] = useState<FilterCategory>('All');
  const [selectedProject, setSelectedProject] = useState<ProfileProject | null>(null);
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  const filteredProjects =
    activeCategory === 'All'
      ? PROFILE.projects
      : PROFILE.projects.filter((project) => project.category === activeCategory);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (selectedProject && !dialog.open) {
      dialog.showModal();
    } else if (!selectedProject && dialog.open) {
      dialog.close();
    }
  }, [selectedProject]);

  // Fallback light-dismiss for browsers without native dialog closedby="any"
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return;

    const isOutside = (e: PointerEvent) => {
      const rect = dialog.getBoundingClientRect();
      return (
        e.clientX < rect.left ||
        e.clientX > rect.right ||
        e.clientY < rect.top ||
        e.clientY > rect.bottom
      );
    };

    let pressedOutside = false;
    const onPointerDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onPointerUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) {
        dialog.close();
      }
      pressedOutside = false;
    };

    dialog.addEventListener('pointerdown', onPointerDown);
    dialog.addEventListener('pointerup', onPointerUp);
    return () => {
      dialog.removeEventListener('pointerdown', onPointerDown);
      dialog.removeEventListener('pointerup', onPointerUp);
    };
  }, []);

  const handleClose = () => {
    const dialog = dialogRef.current;
    if (dialog?.open) {
      dialog.close();
    }
    setSelectedProject(null);
  };

  return (
    <section id="projects" className="section">
      <div className="container">
        <div className="section-header">
          <span className="section-eyebrow">Featured Work</span>
          <h2 className="section-title">Enterprise Systems &amp; AI Projects</h2>
          <p className="section-subtitle">
            Filter by domain and select any project card to inspect the problem, architecture, and
            verified impact.
          </p>
        </div>

        <div className="filter-bar" role="group" aria-label="Filter projects by category">
          {PROFILE.projectCategories.map((category) => (
            <button
              key={category}
              type="button"
              className="neu-filter-btn"
              aria-pressed={activeCategory === category}
              onClick={() => setActiveCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="projects-grid">
          {filteredProjects.map((project) => (
            <button
              key={project.id}
              type="button"
              className="neu-card-interactive project-card"
              onClick={() => setSelectedProject(project)}
            >
              <div className="project-meta">
                <span className="project-category">{project.category}</span>
                {project.metric && <span className="project-metric">{project.metric}</span>}
              </div>

              <h3 className="project-title">{project.title}</h3>
              <div className="project-org">
                {project.organization} · {project.period}
              </div>

              <p className="project-summary">{project.summary}</p>

              <div className="project-tags">
                {project.technologies.slice(0, 3).map((tech) => (
                  <span key={tech} className="project-tag">
                    {tech}
                  </span>
                ))}
                {project.technologies.length > 3 && (
                  <span className="project-tag">+{project.technologies.length - 3}</span>
                )}
              </div>

              <span className="project-footer-link">
                <span>View case details</span>
                <ArrowUpRight size={15} aria-hidden="true" />
              </span>
            </button>
          ))}
        </div>

        <dialog
          ref={dialogRef}
          className="project-dialog"
          aria-labelledby="project-dialog-title"
          {...({ closedby: 'any' } as Record<string, string>)}
          onClose={() => {
            if (dialogRef.current) {
              dialogRef.current.returnValue = '';
            }
            setSelectedProject(null);
          }}
        >
          {selectedProject && (
            <div className="project-dialog-inner">
              <div className="dialog-header">
                <div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                    <span className="project-category">{selectedProject.category}</span>
                    {selectedProject.metric && (
                      <span className="project-metric">{selectedProject.metric}</span>
                    )}
                  </div>
                  <h1 id="project-dialog-title" className="dialog-title">
                    {selectedProject.title}
                  </h1>
                  <p className="dialog-subtitle">
                    {selectedProject.organization} · {selectedProject.period}
                  </p>
                </div>

                <button
                  type="button"
                  className="neu-icon-btn neu-icon-btn-sm"
                  aria-label="Close project details"
                  onClick={handleClose}
                  autoFocus
                >
                  <X size={16} aria-hidden="true" />
                </button>
              </div>

              <div className="dialog-section">
                <div className="dialog-section-label">Problem</div>
                <p>{selectedProject.problem}</p>
              </div>

              <div className="dialog-section">
                <div className="dialog-section-label">Solution</div>
                <p>{selectedProject.solution}</p>
              </div>

              <div className="dialog-section">
                <div className="dialog-section-label">Impact</div>
                <p>{selectedProject.impact}</p>
              </div>

              <div>
                <div className="dialog-section-label" style={{ marginBottom: '0.6rem' }}>
                  Technologies &amp; Practices
                </div>
                <div className="tag-row">
                  {selectedProject.technologies.map((tech) => (
                    <span key={tech} className="neu-pill skill-pill">
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button type="button" className="neu-btn neu-btn-sm" onClick={handleClose}>
                  Close
                </button>
              </div>
            </div>
          )}
        </dialog>
      </div>
    </section>
  );
}
