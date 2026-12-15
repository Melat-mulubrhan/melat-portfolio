import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowIcon, CloseIcon, GitHubIcon } from './Icons.jsx'

export default function ProjectModal({ project, onClose }) {
  const [activeShot, setActiveShot] = useState(0)

  useEffect(() => {
    setActiveShot(0)
  }, [project?.id])

  useEffect(() => {
    if (!project) return undefined

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        onClose()
      } else if (event.key === 'ArrowRight' && project.screenshots.length > 1) {
        setActiveShot((prev) => (prev + 1) % project.screenshots.length)
      } else if (event.key === 'ArrowLeft' && project.screenshots.length > 1) {
        setActiveShot((prev) => (prev - 1 + project.screenshots.length) % project.screenshots.length)
      }
    }

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [project, onClose])

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          key={project.id}
          className="modal-backdrop"
          role="presentation"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.24 }}
          onClick={(event) => {
            if (event.target === event.currentTarget) onClose()
          }}
        >
          <motion.div
            className="project-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-modal-title"
            initial={{ opacity: 0, y: 28, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.98 }}
            transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
          >
            {(() => {
              const currentShot = project.screenshots[activeShot] || project.screenshots[0]
              return (
                <>
                  <div className="modal-header">
                    <div className="modal-title-group">
                      <span className="modal-meta">
                        <span>{project.category}</span>
                        <span aria-hidden="true">/</span>
                        <span>{project.status}</span>
                        <span aria-hidden="true">/</span>
                        <span>{project.year}</span>
                      </span>
                      <h3 id="project-modal-title">{project.name}</h3>
                      <p className="modal-subtitle">{project.subtitle}</p>
                    </div>
                    <button
                      type="button"
                      className="modal-close"
                      onClick={onClose}
                      aria-label="Close project details"
                      autoFocus
                    >
                      <CloseIcon />
                    </button>
                  </div>

                  <div className="modal-body">
                    <div className="modal-gallery">
                      <div className="exhibition-frame exhibition-frame--modal">
                        <div className="exhibition-topbar" aria-hidden="true">
                          <span className="exhibition-label">{currentShot.caption}</span>
                          <span className="exhibition-index">
                            0{activeShot + 1} / 0{project.screenshots.length}
                          </span>
                        </div>
                        <div className="modal-shot-stage">
                          <motion.img
                            key={currentShot.src}
                            src={currentShot.src}
                            alt={currentShot.alt}
                            initial={{ opacity: 0.35 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 0.25 }}
                          />
                        </div>
                      </div>

                      {project.screenshots.length > 1 && (
                        <div className="modal-thumbs" role="group" aria-label="Project screenshots">
                          {project.screenshots.map((shot, idx) => (
                            <button
                              key={shot.src}
                              type="button"
                              className={`modal-thumb${idx === activeShot ? ' is-active' : ''}`}
                              onClick={() => setActiveShot(idx)}
                              aria-pressed={idx === activeShot}
                            >
                              <img src={shot.src} alt="" aria-hidden="true" />
                              <span>{shot.caption}</span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="modal-details-grid">
                      <div className="modal-column">
                        <div className="modal-block">
                          <h4>Overview</h4>
                          <p>{project.caseStudy.overview}</p>
                        </div>
                        <div className="modal-block">
                          <h4>Architecture</h4>
                          <p>{project.caseStudy.architecture}</p>
                        </div>
                        <div className="modal-block">
                          <h4>Engineering Highlights</h4>
                          <ul className="modal-list">
                            {project.caseStudy.highlights.map((item) => (
                              <li key={item}>{item}</li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      <div className="modal-column modal-column--side">
                        <div className="modal-block">
                          <h4>Main Features</h4>
                          <ul className="modal-list">
                            {project.features.map((feature) => (
                              <li key={feature}>{feature}</li>
                            ))}
                          </ul>
                        </div>

                        <div className="modal-block">
                          <h4>Technologies Used</h4>
                          <ul className="tech-pills">
                            {project.technologies.map((tech) => (
                              <li key={tech}>{tech}</li>
                            ))}
                          </ul>
                        </div>

                        <div className="modal-actions">
                          {project.githubUrl && (
                            <a
                              className="button button--secondary"
                              href={project.githubUrl}
                              target="_blank"
                              rel="noreferrer"
                            >
                              <GitHubIcon size={15} />
                              <span>View Source</span>
                              <ArrowIcon diagonal />
                            </a>
                          )}
                          {project.liveUrl ? (
                            <a
                              className="button button--primary"
                              href={project.liveUrl}
                              target="_blank"
                              rel="noreferrer"
                            >
                              <span>{project.liveLabel || 'Live Website'}</span>
                              <ArrowIcon diagonal />
                            </a>
                          ) : (
                            project.liveNote && <p className="modal-note">{project.liveNote}</p>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )
            })()}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
