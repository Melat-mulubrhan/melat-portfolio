 
import { useEffect, useState } from 'react'
import { MotionConfig, motion, useScroll, useSpring } from 'motion/react'
import Header from './components/Header.jsx'
import ProjectModal from './components/ProjectModal.jsx'
import DigitalWorld from './components/digital-world/DigitalWorld.jsx'
import { WORLD_PROJECTS } from './components/digital-world/worldProjects.js'
import Hero from './sections/Hero.jsx'
import About from './sections/About.jsx'
import Journey from './sections/Journey.jsx'
import Projects from './sections/Projects.jsx'
import Skills from './sections/Skills.jsx'
import Experience from './sections/Experience.jsx'
import Contact from './sections/Contact.jsx'
import { chapters, identity, projects } from './data/portfolio.js'
import { ArrowIcon, GitHubIcon, LinkedInIcon } from './components/Icons.jsx'

function getInitialTheme() {
  try {
    const saved = localStorage.getItem('melat-theme')
    if (saved === 'light' || saved === 'dark') return saved
  } catch {
    // ignore storage access issues
  }
  return 'dark'
}

export default function App() {
  const [activeSection, setActiveSection] = useState('home')
  const [theme, setTheme] = useState(getInitialTheme)
  const [selectedProject, setSelectedProject] = useState(null)
  const [worldOpen, setWorldOpen] = useState(false)

  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 160,
    damping: 28,
    restDelta: 0.001,
  })

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)

    try {
      localStorage.setItem('melat-theme', theme)
    } catch {
      // ignore storage access issues
    }

    const metaTheme = document.querySelector('meta[name="theme-color"]')
    if (metaTheme) {
      metaTheme.setAttribute(
        'content',
        theme === 'light' ? '#f5f1e8' : '#07080a'
      )
    }
  }, [theme])

  useEffect(() => {
    if (worldOpen) return undefined

    const sections = document.querySelectorAll('main section[id]')

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((entry) => entry.isIntersecting)

        if (visible.length) {
          visible.sort(
            (a, b) => b.intersectionRatio - a.intersectionRatio
          )
          setActiveSection(visible[0].target.id)
        }
      },
      {
        rootMargin: '-20% 0px -60% 0px',
        threshold: [0, 0.25, 0.5],
      }
    )

    sections.forEach((section) => observer.observe(section))

    return () => observer.disconnect()
  }, [worldOpen])

  function toggleTheme() {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))
  }

  function openProjectById(id) {
    const match = projects.find((project) => project.id === id)
    if (match) setSelectedProject(match)
  }

  function openWorld() {
    setSelectedProject(null)
    setWorldOpen(true)
    window.scrollTo({ top: 0, behavior: 'instant' })
  }

  function exitWorld() {
    setWorldOpen(false)
    window.scrollTo({ top: 0, behavior: 'instant' })
  }

  const currentChapter =
    chapters.find((ch) => ch.id === activeSection) || chapters[0]

  return (
    <MotionConfig reducedMotion="user">
      {worldOpen ? (
        <DigitalWorld
          projects={WORLD_PROJECTS}
          title="My Digital World"
          onExit={exitWorld}
          exitLabel="Back to Portfolio"
        />
      ) : (
        <>
          <a className="skip-link" href="#main-content">
            Skip to content
          </a>

          <motion.div
            className="scroll-progress"
            aria-hidden="true"
            style={{ scaleX }}
          />

          <Header
            activeSection={activeSection}
            theme={theme}
            onToggleTheme={toggleTheme}
            onOpenWorld={openWorld}
          />

          {activeSection !== 'home' && (
            <div className="chapter-telemetry" aria-hidden="true">
              <span className="telemetry-dot" />
              <span>
                CH.{currentChapter.code} // {currentChapter.title}
              </span>
            </div>
          )}

          <main id="main-content">
            <Hero onOpenWorld={openWorld} />
            <About />
            <Journey onSelectProjectById={openProjectById} />
            <Projects onOpenProject={setSelectedProject} />
            <Skills />
            <Experience />
            <Contact />
          </main>

          <footer className="site-footer section-shell">
            <div className="footer-top">
              <a className="brand footer-brand" href="#home">
                <span className="brand-mark" aria-hidden="true">
                  {identity.shortMark}
                </span>
                <span className="brand-stack">
                  <span className="brand-name">{identity.brand}</span>
                  <span className="brand-sub">{identity.concept}</span>
                </span>
              </a>

              <p className="footer-tagline">
                {identity.name} · Software Engineering Student at ASTU
              </p>

              <div className="footer-links">
                <a
                  href={identity.github}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="GitHub profile"
                >
                  <GitHubIcon size={15} />
                </a>

                <a
                  href={identity.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="LinkedIn profile"
                >
                  <LinkedInIcon size={15} />
                </a>

                <a className="back-top" href="#home" aria-label="Back to top">
                  <span>BACK TO TOP</span>
                  <ArrowIcon diagonal />
                </a>
              </div>
            </div>

            <div className="footer-bottom">
              <small>
                © {new Date().getFullYear()} {identity.name}. Crafted with
                Astro, Preact & Three.js.
              </small>
              <small>{identity.location}</small>
            </div>
          </footer>

          <ProjectModal
            project={selectedProject}
            onClose={() => setSelectedProject(null)}
          />
        </>
      )}
    </MotionConfig>
  )
}
