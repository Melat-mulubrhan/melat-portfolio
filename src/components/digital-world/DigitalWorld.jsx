import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { THEME_ORDER, THEMES } from './layout.js';
import { isExternalUrl, normalizeProjects, splitParagraphs } from './projectUtils.js';
import { isVisited, useProgress } from './progress.js';
import 'bootstrap-icons/font/bootstrap-icons.css';
import './world.css';

const World3D = lazy(() => import('./World3D.jsx'));

function trapTab(event, container) {
  if (event.key !== 'Tab' || !container) return;
  const items = container.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])');
  if (!items.length) return;
  const first = items[0];
  const last = items[items.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}

function ProjectPanel({ project, theme, onClose }) {
  const ref = useRef(null);
  const closeRef = useRef(null);
  const paragraphs = splitParagraphs(project.description);
  const features = Array.isArray(project.features) ? project.features : project.raw?.features || [];
  const meta = [project.role, project.year].filter(Boolean).join(' · ');
  const hasBody = project.summary || paragraphs.length || project.tags.length || project.links.length || project.image || features.length;
  const screenshots = Array.isArray(project.raw?.screenshots) ? project.raw.screenshots : [];

  useEffect(() => {
    closeRef.current?.focus({ preventScroll: true });
  }, []);

  return (
    <div className="dw-overlay" onPointerDown={(event) => event.target === event.currentTarget && onClose()}>
      <section
        ref={ref}
        className="dw-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="dw-panel-title"
        style={{ '--panel-accent': theme.accent, '--panel-sign': theme.sign }}
        onKeyDown={(event) => trapTab(event, ref.current)}
      >
        <header className="dw-panel-head">
          <span className="dw-chip">{theme.short}</span>
          <button ref={closeRef} type="button" className="dw-close" onClick={onClose} aria-label="Close project details">×</button>
        </header>
        <div className="dw-panel-body">
          <h2 id="dw-panel-title">{project.title}</h2>
          {meta && <p className="dw-meta">{meta}</p>}
          {project.image && (
            <img className="dw-panel-image" src={project.image.src} alt={project.image.alt} loading="lazy" decoding="async" />
          )}
          {screenshots.length > 1 && (
            <div className="dw-museum-gallery" aria-label="Project museum screenshots">
              {screenshots.map((shot) => (
                <figure key={shot.src}>
                  <img src={shot.src} alt={shot.alt || project.title} loading="lazy" decoding="async" />
                  {shot.caption && <figcaption>{shot.caption}</figcaption>}
                </figure>
              ))}
            </div>
          )}
          {project.summary && <p className="dw-summary">{project.summary}</p>}
          {paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
          {features.length > 0 && (
            <>
              <h3>Main features</h3>
              <ul className="dw-features">
                {features.map((feature) => <li key={feature}>{feature}</li>)}
              </ul>
            </>
          )}
          {project.tags.length > 0 && (
            <ul className="dw-tags">
              {project.tags.map((tag) => <li key={tag}>{tag}</li>)}
            </ul>
          )}
          {project.links.length > 0 && (
            <ul className="dw-links">
              {project.links.map((link) => (
                <li key={link.url}>
                  <a href={link.url} {...(isExternalUrl(link.url) ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          )}
          {!hasBody && <p className="dw-muted">Details for this project haven’t been added yet.</p>}
        </div>
      </section>
    </div>
  );
}

function ProjectIndex({ projects, visited, onSelect, onClose }) {
  const ref = useRef(null);
  useEffect(() => {
    ref.current?.querySelector('.dw-index-item, .dw-close')?.focus({ preventScroll: true });
  }, []);

  return (
    <div className="dw-overlay" onPointerDown={(event) => event.target === event.currentTarget && onClose()}>
      <section
        ref={ref}
        className="dw-panel"
        role="dialog"
        aria-modal="true"
        aria-label="Project list"
        style={{ '--panel-accent': '#ea6a3c', '--panel-sign': '#1f2430' }}
        onKeyDown={(event) => trapTab(event, ref.current)}
      >
        <header className="dw-panel-head">
          <span className="dw-chip">Project list</span>
          <button type="button" className="dw-close" onClick={onClose} aria-label="Close project list">×</button>
        </header>
        <div className="dw-panel-body">
          <h2>All projects</h2>
          {projects.length === 0 && <p className="dw-muted">No projects have been added yet.</p>}
          {THEME_ORDER.map((themeId) => {
            const items = projects.filter((project) => project.theme === themeId);
            if (!items.length) return null;
            const theme = THEMES[themeId];
            return (
              <div key={themeId} className="dw-index-group">
                <h3>{theme.label}</h3>
                {items.map((project) => (
                  <button key={project.id} type="button" className="dw-index-item" onClick={() => onSelect(project.id)}>
                    <span className="dw-dot" style={{ background: theme.accent }} />
                    <span className="dw-index-title">{project.title}</span>
                    {isVisited(visited, project.id) && <span className="dw-visited">Visited</span>}
                  </button>
                ))}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

function supportsWebGL() {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl') || canvas.getContext('experimental-webgl'));
  } catch {
    return false;
  }
}

export default function DigitalWorld({
  projects = [],
  title = 'Digital World',
  intro = 'Explore the 3D city, enter the developer house, open doors, and discover the project gallery.',
  height = 'min(80vh, 720px)',
  storageKey,
  persist = true,
  touchControls = 'auto',
  onExit,
  exitLabel = 'Back to Portfolio',
  className = '',
  style,
}) {
  const normalized = useMemo(() => normalizeProjects(projects), [projects]);
  const cleanProjects = normalized.projects;
  const projectsById = useMemo(() => new Map(cleanProjects.map((project) => [project.id, project])), [cleanProjects]);
  const { visited, visit } = useProgress({ storageKey, enabled: persist });

  const [started] = useState(true);
  const [openId, setOpenId] = useState(null);
  const [showIndex, setShowIndex] = useState(false);
  const [isTouch, setIsTouch] = useState(false);
  const [moveVector, setMoveVector] = useState({ x: 0, y: 0 });
  const [resetKey, setResetKey] = useState(0);
  const [sceneReady, setSceneReady] = useState(false);
  const [webglAvailable, setWebglAvailable] = useState(true);
  const [timeMode, setTimeMode] = useState('day');
  const rootRef = useRef(null);

  const running = false;
  const touchVisible = touchControls === 'auto' ? isTouch : Boolean(touchControls);

  useEffect(() => {
    setWebglAvailable(supportsWebGL());
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const timer = window.setInterval(() => {
      setTimeMode((mode) => (mode === 'day' ? 'night' : 'day'));
    }, 120000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const media = window.matchMedia('(pointer: coarse)');
    const update = () => setIsTouch(media.matches);
    update();
    media.addEventListener?.('change', update);
    return () => media.removeEventListener?.('change', update);
  }, []);

  useEffect(() => {
    if (!openId) return undefined;
    const escape = (event) => {
      if (event.key === 'Escape') setOpenId(null);
    };
    window.addEventListener('keydown', escape);
    return () => window.removeEventListener('keydown', escape);
  }, [openId]);

  useEffect(() => {
    if (!started) return;
    try {
      window.localStorage.setItem('digital-world:tutorial:v1', 'seen');
    } catch {
      // The tutorial can remain session-only when storage is unavailable.
    }
  }, [started]);

  const openProject = useCallback((id) => {
    const project = projectsById.get(id);
    if (!project) return;
    setMoveVector({ x: 0, y: 0 });
    visit(id);
    setOpenId(id);
  }, [projectsById, visit]);

  const openData = openId ? projectsById.get(openId) : null;
  const rootClass = ['dw-root', 'dw-root-3d', touchVisible ? 'has-touch' : '', className].filter(Boolean).join(' ');

  if (!webglAvailable) {
    return (
      <div className={rootClass} style={{ height, ...style }}>
        <div className="dw-fallback">
          <p className="dw-chip">WebGL unavailable</p>
          <h2>Explore the portfolio</h2>
          <p>3D rendering is unavailable in this browser. All projects remain accessible below.</p>
          <div className="dw-fallback-list">
            {cleanProjects.map((project) => (
              <button key={project.id} type="button" onClick={() => openProject(project.id)}>
                <span>{project.title}</span>
                <small>{project.theme}</small>
              </button>
            ))}
          </div>
          {onExit && <button type="button" className="dw-btn dw-btn-ghost" onClick={onExit}>{exitLabel}</button>}
        </div>
        {openData && <ProjectPanel project={openData} theme={THEMES[openData.theme]} onClose={() => setOpenId(null)} />}
      </div>
    );
  }

  return (
    <div
      ref={rootRef}
      className={rootClass}
      style={{ height, ...style }}
      tabIndex={0}
      role="application"
      aria-label={`${title}. ${intro}`}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && openId) setOpenId(null);
        if (event.key === 'Escape' && showIndex) setShowIndex(false);
      }}
    >
      <Suspense fallback={null}>
        <World3D
          projects={cleanProjects}
          showroom
          visited={visited}
          running={running}
          moveVector={moveVector}
          resetKey={resetKey}
          onOpenProject={openProject}
          timeMode={timeMode}
          onReady={() => setSceneReady(true)}
        />
      </Suspense>

      {!sceneReady && (
        <div className="dw3d-loading-overlay">
          <span />
          Loading 3D world
        </div>
      )}

      <header className="dw-showroom-head">
        <div>
          <span className="dw-showroom-kicker">SELECTED WORK · 2026</span>
          <strong>Selected Work</strong>
        </div>
        <div className="dw-showroom-actions">
          <button type="button" onClick={() => setTimeMode((mode) => (mode === 'day' ? 'night' : 'day'))}>
            <i className={`bi ${timeMode === 'day' ? 'bi-moon-stars-fill' : 'bi-sun-fill'}`} aria-hidden="true" />
          </button>
          {onExit && <button type="button" onClick={onExit}>Close <i className="bi bi-x-lg" aria-hidden="true" /></button>}
        </div>
      </header>

      <div className="dw-profile-card">
        <img src="/melat-classic-github-avatar.jpg?v=20261214" alt="Melat Mulubrhan" />
        <div>
          <strong>Melat Mulubrhan</strong>
          <span>Software Engineering Student</span>
        </div>
      </div>

      <nav className="dw-project-rail" aria-label="Featured projects">
        {cleanProjects.map((project, index) => (
          <button
            type="button"
            key={project.id}
            className={isVisited(visited, project.id) ? 'is-visited' : ''}
            onClick={() => openProject(project.id)}
          >
            <span className="dw-project-number">{String(index + 1).padStart(2, '0')}</span>
            {project.image?.src && <img src={project.image.src} alt="" loading="lazy" />}
            <span className="dw-project-name">{project.title}</span>
          </button>
        ))}
      </nav>

      {openData && <ProjectPanel project={openData} theme={THEMES[openData.theme]} onClose={() => setOpenId(null)} />}
      {showIndex && (
        <ProjectIndex
          projects={cleanProjects}
          visited={visited}
          onClose={() => setShowIndex(false)}
          onSelect={(id) => openProject(id)}
        />
      )}
    </div>
  );
}
