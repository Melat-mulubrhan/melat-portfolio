import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import TouchPad from './TouchPad.jsx';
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
  intro = 'Walk through a cinematic developer universe. Discover the studio and open interactive project exhibitions.',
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

  const [started, setStarted] = useState(false);
  const [openId, setOpenId] = useState(null);
  const [showIndex, setShowIndex] = useState(false);
  const [nearId, setNearId] = useState(null);
  const [playerPosition, setPlayerPosition] = useState({ x: 0, z: 28 });
  const [isTouch, setIsTouch] = useState(false);
  const [moveVector, setMoveVector] = useState({ x: 0, y: 0 });
  const [resetKey, setResetKey] = useState(0);
  const [sceneReady, setSceneReady] = useState(false);
  const [webglAvailable, setWebglAvailable] = useState(true);
  const [timeMode, setTimeMode] = useState('day');
  const [driveMode, setDriveMode] = useState(false);
  const [carNear, setCarNear] = useState(false);
  const [showRoadGuide, setShowRoadGuide] = useState(true);
  const rootRef = useRef(null);

  const running = started && !openId && !showIndex;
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

   const startGame = () => {
     setStarted(true);
     requestAnimationFrame(() => rootRef.current?.focus({ preventScroll: true }));
   };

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
        if (event.code === 'KeyC' && !event.repeat) {
          event.preventDefault();
          setDriveMode((mode) => mode ? false : (carNear ? true : mode));
        }
      }}
    >
      <Suspense fallback={null}>
        <World3D
          projects={cleanProjects}
          visited={visited}
          running={running}
          moveVector={moveVector}
          resetKey={resetKey}
          onNearChange={setNearId}
          onOpenProject={openProject}
          onPlayerMove={setPlayerPosition}
          driveMode={driveMode}
          onCarNearChange={setCarNear}
          onCarMove={setPlayerPosition}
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

      {started && (
        <>
          <header className="dw-universe-head">
            <div>
              <span>DEVELOPER UNIVERSE · 2026</span>
              <strong>Melat Mulubrhan</strong>
            </div>
            <nav className="dw-universe-actions" aria-label="World controls">
              <button type="button" onClick={() => setShowIndex(true)} aria-label="Open project directory">
                <i className="bi bi-grid-3x3-gap-fill" aria-hidden="true" />
              </button>
              <button type="button" onClick={() => setTimeMode((mode) => (mode === 'day' ? 'night' : 'day'))} aria-label="Change environment lighting">
                <i className={`bi ${timeMode === 'day' ? 'bi-moon-stars-fill' : 'bi-sun-fill'}`} aria-hidden="true" />
              </button>
              {onExit && <button type="button" className="dw-universe-close" onClick={onExit}>Exit <i className="bi bi-x-lg" aria-hidden="true" /></button>}
            </nav>
          </header>

          <div className="dw-universe-identity">
            <img src="/melat-classic-github-avatar.jpg?v=20261214" alt="Melat Mulubrhan" />
            <div>
              <strong>Melat Mulubrhan</strong>
              <span>Software Engineering Student · ASTU</span>
            </div>
          </div>

          {nearId && projectsById.get(nearId) && (
            <button type="button" className="dw-universe-prompt" onClick={() => openProject(nearId)}>
              <span>{touchVisible ? 'TAP' : 'E'}</span>
              <strong>Explore {projectsById.get(nearId).title}</strong>
            </button>
          )}

          {!driveMode && carNear && (
            <button type="button" className="dw-car-prompt" onClick={() => setDriveMode(true)}>
              <i className="bi bi-car-front-fill" aria-hidden="true" />
              <span><small>VEHICLE</small><strong>Enter the car</strong></span>
              <kbd>{touchVisible ? 'TAP' : 'C'}</kbd>
            </button>
          )}

          {started && (
            <div className="dw-vehicle-dock" role="group" aria-label="Movement mode">
              <button type="button" className={!driveMode ? 'active' : ''} onClick={() => setDriveMode(false)}>
                <i className="bi bi-person-walking" aria-hidden="true" /> Walk
              </button>
              <button type="button" className={driveMode ? 'active' : ''} onClick={() => setDriveMode(true)}>
                <i className="bi bi-car-front-fill" aria-hidden="true" /> {driveMode ? 'Driving' : 'Drive'}
              </button>
              {driveMode && <button type="button" className="dw-car-exit" onClick={() => setDriveMode(false)}>Exit car</button>}
            </div>
          )}

          {showRoadGuide && (
            <div className="dw-road-guide" role="complementary" aria-label="Visitor driving instructions">
              <button type="button" className="dw-road-guide-close" onClick={() => setShowRoadGuide(false)} aria-label="Close visitor guide">
                <i className="bi bi-x-lg" aria-hidden="true" />
              </button>
              <span className="dw-road-guide-label"><i className="bi bi-signpost-2-fill" aria-hidden="true" /> VISITOR GUIDE</span>
              <strong>{driveMode ? 'Follow the illuminated road' : 'Visit houses, pond & horse'}</strong>
              <div className="dw-road-guide-keys">
                <span><kbd>W</kbd><kbd>S</kbd> Forward / reverse</span>
                <span><kbd>A</kbd><kbd>D</kbd> Steer</span>
                <span><kbd>C</kbd> Enter / exit car</span>
              </div>
            </div>
          )}

          {touchVisible && running && (
            <TouchPad
              onMove={setMoveVector}
              onAction={() => {
                if (driveMode) setDriveMode(false);
                else if (carNear) setDriveMode(true);
                else if (nearId) openProject(nearId);
              }}
              ready={Boolean(driveMode || carNear || nearId)}
              actionLabel={driveMode ? 'Exit car' : carNear ? 'Enter car' : nearId ? 'Explore' : 'Move'}
            />
          )}
        </>
      )}

      {!started && (
        <div className="dw-overlay dw-universe-intro">
          <section className="dw-universe-start" role="dialog" aria-label="Enter the Developer Universe">
            <div className="dw-universe-mark">M / 01</div>
            <p className="dw-universe-eyebrow">INTERACTIVE PORTFOLIO</p>
            <h2>Developer Universe</h2>
            <p>Explore a cinematic architectural world built around software, identity and selected work.</p>
            <div className="dw-universe-controls">
              <span><kbd>WASD</kbd> Move</span>
              <span><kbd>SHIFT</kbd> Run</span>
              <span><kbd>DRAG</kbd> Look</span>
              <span><kbd>E</kbd> Explore</span>
            </div>
            <button type="button" className="dw-universe-enter" onClick={startGame}>
              Enter the universe <i className="bi bi-arrow-right" aria-hidden="true" />
            </button>
          </section>
        </div>
      )}

      {openData && <ProjectPanel project={openData} theme={THEMES[openData.theme]} onClose={() => setOpenId(null)} />}
      {showIndex && (
        <ProjectIndex
          projects={cleanProjects}
          visited={visited}
          onClose={() => setShowIndex(false)}
          onSelect={(id) => {
            setShowIndex(false);
            openProject(id);
          }}
        />
      )}
    </div>
  );
}
