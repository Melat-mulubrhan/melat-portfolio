import { useState } from 'react'
import { motion } from 'motion/react'
import { projects } from '../data/portfolio.js'
import SectionHeading from '../components/SectionHeading.jsx'
import { ArrowIcon, GitHubIcon } from '../components/Icons.jsx'

const categories = ['All', 'SaaS', 'Full-Stack', 'Frontend']

export default function Projects({ onOpenProject }) {
  const [selectedCategory, setSelectedCategory] = useState('All')

  const filteredProjects =
    selectedCategory === 'All'
      ? projects
      : projects.filter((project) => project.category === selectedCategory)

  return (
    <section
      className="projects-section section-shell section-space"
      id="projects"
      aria-labelledby="projects-title"
    >
      <div className="projects-top-bar">
        <SectionHeading
          eyebrow="What I build"
          title="Selected work as"
          accentTitle="digital case studies."
          description="Real projects from my repositories and development work. Each exhibition frame captures actual interfaces—open any case study to inspect multiple views and architecture notes."
          number="03"
          headingId="projects-title"
        />

        <div className="project-filters" role="group" aria-label="Filter projects by category">
          {categories.map((category) => {
            const count =
              category === 'All'
                ? projects.length
                : projects.filter((p) => p.category === category).length
            const active = selectedCategory === category
            return (
              <button
                key={category}
                type="button"
                className={`filter-pill${active ? ' is-active' : ''}`}
                aria-pressed={active}
                onClick={() => setSelectedCategory(category)}
              >
                <span>{category}</span>
                <span className="filter-count">{count}</span>
              </button>
            )
          })}
        </div>
      </div>

      <div className="case-studies-list">
        {filteredProjects.map((project, index) => {
          const leadShot = project.screenshots[0]
          const isReversed = index % 2 === 1
          const projectNumber = `0${projects.indexOf(project) + 1}`

          return (
            <motion.article
              key={project.id}
              layout
              className={`case-spread${isReversed ? ' case-spread--reversed' : ''}`}
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.16 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="case-media">
                <button
                  type="button"
                  className="case-media-trigger"
                  onClick={() => onOpenProject(project)}
                  aria-label={`View screenshots and details for ${project.name}`}
                >
                  <motion.div
                    className="exhibition-frame"
                    initial={{ clipPath: 'inset(10% 0% 0% 0%)' }}
                    whileInView={{ clipPath: 'inset(0% 0% 0% 0%)' }}
                    viewport={{ once: true, amount: 0.25 }}
                    transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <div className="exhibition-topbar" aria-hidden="true">
                      <span className="exhibition-label">
                        {projectNumber} // {leadShot.caption}
                      </span>
                      {project.screenshots.length > 1 && (
                        <span className="exhibition-index">
                          {project.screenshots.length} VIEWS
                        </span>
                      )}
                    </div>
                    <div className="exhibition-viewport">
                      <img src={leadShot.src} alt={leadShot.alt} loading="lazy" />
                    </div>
                  </motion.div>
                </button>
              </div>

              <div className="case-copy">
                <div className="case-meta-row">
                  <span className="project-status">
                    <span className="status-indicator" aria-hidden="true" />
                    {project.category} · {project.status}
                  </span>
                  <span className="case-year">{project.year}</span>
                </div>

                <h3>{project.name}</h3>
                <p className="project-subtitle">{project.subtitle}</p>
                <p className="project-description">{project.shortDescription}</p>

                <ul className="project-features" aria-label={`${project.name} main features`}>
                  {project.features.slice(0, 3).map((feature) => (
                    <li key={feature}>{feature}</li>
                  ))}
                </ul>

                <ul className="tech-pills" aria-label={`${project.name} technologies`}>
                  {project.technologies.map((tech) => (
                    <li key={tech}>{tech}</li>
                  ))}
                </ul>

                <div className="project-actions">
                  <button
                    type="button"
                    className="button button--primary button--compact"
                    onClick={() => onOpenProject(project)}
                  >
                    <span>View Project Details</span>
                    <ArrowIcon />
                  </button>

                  <div className="project-external-links">
                    {project.githubUrl && (
                      <a
                        className="icon-text-link"
                        href={project.githubUrl}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <GitHubIcon size={15} />
                        <span>GitHub</span>
                      </a>
                    )}
                    {project.liveUrl && (
                      <a
                        className="icon-text-link"
                        href={project.liveUrl}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <span>{project.liveLabel || 'Live Site'}</span>
                        <ArrowIcon diagonal />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </motion.article>
          )
        })}
      </div>
    </section>
  )
}
