import { useEffect, useRef, useState } from 'react'
import { motion, useScroll, useTransform } from 'motion/react'
import { identity } from '../data/portfolio.js'
import { ArrowIcon, GitHubIcon, LinkedInIcon } from '../components/Icons.jsx'
import BeyondCodeVisual from '../components/BeyondCodeVisual.jsx'

function EditorialPortrait() {
  const [imageFailed, setImageFailed] = useState(false)

  return (
    <div className="editorial-portrait">
      {!imageFailed ? (
        <img
          src="/melat-classic-github-avatar.jpg?v=20261214"
          alt="Portrait of Melat Mulubrhan"
          width="392"
          height="439"
          fetchPriority="high"
          decoding="async"
          onError={() => setImageFailed(true)}
        />
      ) : (
        <div className="editorial-portrait-fallback" role="img" aria-label="Melat Mulubrhan">
          <span>M.</span>
        </div>
      )}
    </div>
  )
}

export default function Hero({ onOpenWorld }) {
  const [roleIndex, setRoleIndex] = useState(0)
  const heroRef = useRef(null)

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start']
  })

  const headlineY = useTransform(scrollYProgress, [0, 1], [0, -38])
  const visualY = useTransform(scrollYProgress, [0, 1], [0, 42])

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (prefersReduced) return undefined

    const timer = window.setInterval(() => {
      setRoleIndex((prev) => (prev + 1) % identity.roles.length)
    }, 3200)

    return () => window.clearInterval(timer)
  }, [])

  const marqueeText = identity.marqueeItems.join('  ·  ')

  return (
    <section
      ref={heroRef}
      className="hero section-shell"
      id="home"
      aria-labelledby="hero-title"
    >
      <div className="hero-meta-bar">
        <span className="hero-chapter">
          <span className="status-dot" aria-hidden="true" />
          00 // PROLOGUE
        </span>
        <span className="hero-edition">{identity.location.toUpperCase()} · ASTU</span>
      </div>

      <motion.div className="hero-statement" style={{ y: headlineY }}>
        <p className="hero-kicker">MELAT — BEYOND THE CODE</p>
        <h1 id="hero-title" className="hero-monumental">
          <span className="line-mask">
            <motion.span
              className="line-inner line-solid"
              initial={{ y: '105%', opacity: 0 }}
              animate={{ y: '0%', opacity: 1 }}
              transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
            >
              MELAT
            </motion.span>
          </span>
          <span className="line-mask">
            <motion.span
              className="line-inner line-serif"
              initial={{ y: '105%', opacity: 0 }}
              animate={{ y: '0%', opacity: 1 }}
              transition={{ duration: 0.78, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
            >
              Beyond the Code.
            </motion.span>
          </span>
        </h1>
      </motion.div>

      <div className="hero-stage">
        <motion.div
          className="hero-editorial-col"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="identity-plate">
            <EditorialPortrait />
            <div className="identity-meta">
              <p className="hero-name">{identity.name}</p>
              <p className="hero-university">
                Software Engineering · Adama Science &amp; Technology University
              </p>
              <div className="hero-role-rotator" aria-live="polite">
                <span className="rotator-prefix" aria-hidden="true">
                  //
                </span>
                <span key={identity.roles[roleIndex]} className="rotator-text">
                  {identity.roles[roleIndex]}
                </span>
              </div>
            </div>
          </div>

          <p className="hero-intro">{identity.heroIntro}</p>

          <div className="hero-actions">
            <a className="button button--primary" href="#projects">
              <span>View Projects</span>
              <ArrowIcon />
            </a>
            <a className="button button--secondary" href="#contact">
              <span>Contact Me</span>
              <ArrowIcon diagonal />
            </a>
            <button
              className="button button--world"
              type="button"
              onClick={onOpenWorld}
            >
              <span>Explore Digital World</span>
              <i className="bi bi-compass" aria-hidden="true" />
            </button>
          </div>

          <div className="hero-socials" aria-label="Social profiles">
            <a
              className="social-link"
              href={identity.github}
              target="_blank"
              rel="noreferrer"
            >
              <GitHubIcon size={16} />
              <span>GitHub</span>
              <ArrowIcon diagonal />
            </a>
            <a
              className="social-link"
              href={identity.linkedin}
              target="_blank"
              rel="noreferrer"
            >
              <LinkedInIcon size={16} />
              <span>LinkedIn</span>
              <ArrowIcon diagonal />
            </a>
          </div>
        </motion.div>

        <motion.div
          className="hero-visual-col"
          style={{ y: visualY }}
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.28, ease: [0.22, 1, 0.36, 1] }}
        >
          <BeyondCodeVisual />
        </motion.div>
      </div>

      <div className="hero-marquee" aria-hidden="true">
        <div className="marquee-track">
          <span>{marqueeText} · </span>
          <span>{marqueeText} · </span>
        </div>
      </div>
    </section>
  )
}
