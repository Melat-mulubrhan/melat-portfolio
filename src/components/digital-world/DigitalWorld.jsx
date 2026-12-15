import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import TouchPad from './TouchPad.jsx';
import { THEME_ORDER, THEMES } from './layout.js';
import { isExternalUrl, normalizeProjects, splitParagraphs } from './projectUtils.js';
import { getCompletion, isVisited, useProgress } from './progress.js';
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
  intro = 'Explore the 3D portfolio, walk toward a building, and open a project.',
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
  const { visited, discoveries, savedPosition, visit, discover, rememberPosition, reset } = useProgress({ storageKey, enabled: persist });
  const completion = getCompletion(visited, cleanProjects.map((project) => project.id));
  const discoveryCount = Object.keys(discoveries).length;

  const [started, setStarted] = useState(() => {
    try {
      return typeof window !== 'undefined' && window.localStorage.getItem('digital-world:tutorial:v1') === 'seen';
    } catch {
      return false;
    }
  });
  const [openId, setOpenId] = useState(null);
  const [showIndex, setShowIndex] = useState(false);
  const [nearId, setNearId] = useState(null);
  const [isTouch, setIsTouch] = useState(false);
  const [moveVector, setMoveVector] = useState({ x: 0, y: 0 });
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetKey, setResetKey] = useState(0);
  const [sceneReady, setSceneReady] = useState(false);
  const [webglAvailable, setWebglAvailable] = useState(true);
  const [playerPosition, setPlayerPosition] = useState({ x: 0, z: 11 });
  const [timeMode, setTimeMode] = useState('day');
  const [driveMode, setDriveMode] = useState(false);
  const [carNear, setCarNear] = useState(false);
  const [nearEntity, setNearEntity] = useState(null);
  const [npcMessage, setNpcMessage] = useState('');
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
    if (!confirmReset) return undefined;
    const timeout = window.setTimeout(() => setConfirmReset(false), 3000);
    return () => window.clearTimeout(timeout);
  }, [confirmReset]);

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

  useEffect(() => {
    if (!persist) return undefined;
    const save = () => rememberPosition(playerPosition.x, 11);
    window.addEventListener('pagehide', save);
    return () => {
      window.removeEventListener('pagehide', save);
      save();
    };
  }, [persist, playerPosition, rememberPosition]);

  const openProject = useCallback((id) => {
    const project = projectsById.get(id);
    if (!project) return;
    setMoveVector({ x: 0, y: 0 });
    visit(id);
    setOpenId(id);
  }, [projectsById, visit]);

  const handleMove = useCallback((vector) => setMoveVector(vector), []);
  const handleNearChange = useCallback((id) => setNearId(id), []);
  const handlePlayerMove = useCallback((position) => {
    setPlayerPosition(position);
    if (position.z < -3) discover('discovery-compass');
  }, [discover]);

  const handleEntityInteract = useCallback((entity) => {
    if (!entity) return;
    const message = entity.id?.startsWith('cat')
      ? `${entity.label} purrs and curls around your feet.`
      : `${entity.label} wagged its tail and gave a friendly bark.`;
    setNpcMessage(message);
    window.setTimeout(() => setNpcMessage(''), 2600);
  }, []);

  const startGame = () => {
    setStarted(true);
    requestAnimationFrame(() => rootRef.current?.focus({ preventScroll: true }));
  };

  const handleReset = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      return;
    }
    reset();
    setResetKey((value) => value + 1);
    setPlayerPosition({ x: 0, z: 11 });
    setNearId(null);
    setConfirmReset(false);
  };

  const openData = openId ? projectsById.get(openId) : null;
  const nearProject = nearId ? projectsById.get(nearId) : null;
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
        if (['e', 'E', 'Enter'].includes(event.key) && running && nearId && !event.repeat) {
          event.preventDefault();
          openProject(nearId);
        }
      }}
    >
      <Suspense fallback={null}>
        <World3D
          projects={cleanProjects}
          visited={visited}
          discoveries={discoveries}
          running={running}
          moveVector={moveVector}
          resetKey={resetKey}
          onNearChange={handleNearChange}
          onOpenProject={openProject}
          onPlayerMove={handlePlayerMove}
          timeMode={timeMode}
          driveMode={driveMode}
          onDriveModeChange={setDriveMode}
          onCarNearChange={setCarNear}
          onEntityNearChange={setNearEntity}
          onEntityInteract={handleEntityInteract}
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
          <div className="dw-hud dw-hud-left">
            <div className="dw-card dw-status">
              <strong className="dw-status-title">{title}</strong>
              <span className="dw-status-count">
                {completion.done ? 'All projects explored!' : `${completion.visited} / ${completion.total} explored`}
                {` · ${discoveryCount} discoveries`}
              </span>
              <div
                className="dw-progress"
                role="progressbar"
                aria-label="Projects explored"
                aria-valuemin={0}
                aria-valuemax={completion.total}
                aria-valuenow={completion.visited}
              >
                <div style={{ width: `${completion.percent}%` }} />
              </div>
            </div>
            <div className="dw-actions">
              <button type="button" className="dw-btn" onClick={() => setShowIndex(true)}>
                <i className="bi bi-grid-3x3-gap-fill" aria-hidden="true" /> Project list
              </button>
              <button
                type="button"
                className="dw-btn dw-btn-ghost"
                onClick={() => setTimeMode((mode) => (mode === 'day' ? 'night' : 'day'))}
                aria-label={`Switch to ${timeMode === 'day' ? 'night' : 'day'} mode`}
              >
                <i className={`bi ${timeMode === 'day' ? 'bi-moon-stars-fill' : 'bi-sun-fill'}`} aria-hidden="true" />
                {timeMode === 'day' ? ' Night' : ' Day'}
              </button>
              <button type="button" className="dw-btn dw-btn-ghost" onClick={handleReset}>
                {confirmReset ? 'Tap again to reset' : 'Reset progress'}
              </button>
              {onExit && <button type="button" className="dw-btn dw-btn-ghost" onClick={onExit}>{exitLabel}</button>}
            </div>
          </div>
          <div className="dw-hud dw-hud-right">
            <div className="dw-minimap-3d" aria-label="World minimap">
              <span className="dw-minimap-title">World map</span>
              {cleanProjects.map((project) => {
                const location = {
                  goomel: { left: '14%', top: '18%' },
                  'pink-fashion': { left: '50%', top: '14%' },
                  'nardis-shop': { left: '86%', top: '18%' },
                  'summer-tutor': { left: '20%', top: '82%' },
                  'personal-portfolio': { left: '80%', top: '82%' },
                }[project.id];
                if (!location) return null;
                return (
                  <button
                    key={project.id}
                    type="button"
                    className={`dw-minimap-project${isVisited(visited, project.id) ? ' is-visited' : ''}`}
                    style={location}
                    aria-label={`Open ${project.title}`}
                    onClick={() => openProject(project.id)}
                  />
                );
              })}
              <span
                className="dw-minimap-player"
                style={{
                  left: `${50 + (playerPosition.x / 44) * 100}%`,
                  top: `${50 + (playerPosition.z / 44) * 100}%`,
                }}
              />
            </div>
          </div>
        </>
      )}

      {started && nearProject && running && (
        <button type="button" className="dw-prompt" onClick={() => openProject(nearProject.id)}>
          <span className="dw-key">{touchVisible ? 'Tap' : 'E'}</span>
          <span>Enter <strong>{nearProject.title}</strong></span>
        </button>
      )}

      {started && !nearProject && ['workroom', 'gallery', 'exit'].includes(nearId) && running && (
        <button
          type="button"
          className="dw-prompt"
          onClick={() => {
            if (nearId === 'exit' && onExit) onExit();
          }}
        >
          <span className="dw-key">{touchVisible ? 'Tap' : 'E'}</span>
          <span>
            {nearId === 'workroom' && 'Enter the developer studio'}
            {nearId === 'gallery' && 'Enter the project gallery'}
            {nearId === 'exit' && 'Exit the developer house'}
          </span>
        </button>
      )}

      {started && carNear && !driveMode && running && (
        <button
          type="button"
          className="dw-prompt"
          onClick={() => setDriveMode(true)}
        >
          <span className="dw-key">{touchVisible ? 'Tap' : 'E'}</span>
          <span>Enter <strong>the car</strong></span>
        </button>
      )}

      {started && nearEntity && !driveMode && running && (
        <button
          type="button"
          className="dw-prompt dw-prompt-secondary"
          onClick={() => {
            handleEntityInteract(nearEntity);
          }}
        >
          <span className="dw-key">{touchVisible ? 'Tap' : 'E'}</span>
          <span>{nearEntity.action || 'Interact'} with <strong>{nearEntity.label}</strong></span>
        </button>
      )}

      {started && npcMessage && (
        <div className="dw-npc-message" role="status" aria-live="polite">{npcMessage}</div>
      )}

      {started && (
        <div className="dw-mode-switch" role="group" aria-label="Movement mode">
          <button
            type="button"
            className={!driveMode ? 'is-active' : ''}
            onClick={() => driveMode && setDriveMode(false)}
            disabled={!driveMode && false}
          >
            <i className="bi bi-person-walking" aria-hidden="true" /> Walk
          </button>
          <button
            type="button"
            className={driveMode ? 'is-active' : ''}
            onClick={() => !driveMode && setDriveMode(true)}
            disabled={driveMode}
          >
            <i className="bi bi-car-front-fill" aria-hidden="true" /> {driveMode ? 'Driving' : 'Drive'}
          </button>
        </div>
      )}

      {started && driveMode && (
        <button type="button" className="dw-exit-car" onClick={() => setDriveMode(false)}>
          <i className="bi bi-door-open-fill" aria-hidden="true" /> Exit car
        </button>
      )}

      {started && touchVisible && running && (
        <TouchPad
          onMove={handleMove}
          onAction={() => {
            if (driveMode) setDriveMode(false);
            else if (carNear) setDriveMode(true);
            else if (nearId) openProject(nearId);
          }}
          ready={Boolean(driveMode || carNear || nearId)}
          actionLabel={driveMode ? 'Exit' : carNear ? 'Enter car' : nearId ? 'Enter' : 'Action'}
        />
      )}

      {!started && (
        <div className="dw-overlay">
          <div className="dw-panel dw-start" role="dialog" aria-label={title}>
            <div className="dw-panel-body">
              <h2>{title}</h2>
              <p>{intro}</p>
              <ul className="dw-help">
                <li><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> or arrow keys to walk</li>
                <li>Hold <kbd>Shift</kbd> to run and drag the scene to move the camera</li>
                <li><kbd>E</kbd>, <kbd>Enter</kbd>, or the action button opens a nearby project</li>
              </ul>
              <div className="dw-start-actions">
                <button type="button" className="dw-btn dw-btn-primary" onClick={startGame}>Start exploring</button>
                {onExit && <button type="button" className="dw-btn dw-btn-ghost" onClick={onExit}>{exitLabel}</button>}
              </div>
            </div>
          </div>
        </div>
      )}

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
