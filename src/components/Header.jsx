 
import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { identity, navigation } from '../data/portfolio.js'
import {
  ArrowIcon,
  CloseIcon,
  GitHubIcon,
  LinkedInIcon,
  MoonIcon,
  SunIcon,
} from './Icons.jsx'

export default function Header({
  activeSection,
  theme,
  onToggleTheme,
  onOpenWorld,
}) {
  const [menuOpen, setMenuOpen] = useState(false)

  function closeMenu() {
    setMenuOpen(false)
  }

  function openWorld() {
    closeMenu()
    onOpenWorld?.()
  }

  useEffect(() => {
    if (!menuOpen) return undefined

    function onKeyDown(event) {
      if (event.key === 'Escape') closeMenu()
    }

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [menuOpen])

  return (
    <header className="site-header">
      <div className="header-inner">
        <a
          className="brand"
          href="#home"
          onClick={closeMenu}
          aria-label="Melat Mulubrhan, home"
        >
          <span className="brand-mark" aria-hidden="true">
            {identity.shortMark}
          </span>
          <span className="brand-stack">
            <span className="brand-name">{identity.brand}</span>
            <span className="brand-sub">{identity.concept}</span>
          </span>
        </a>

        <nav className="desktop-nav" aria-label="Main navigation">
          {navigation.map((item) => {
            const sectionId = item.href.slice(1)
            const isActive = activeSection === sectionId

            return (
              <a
                key={item.href}
                href={item.href}
                className={`desktop-nav-link${isActive ? ' is-active' : ''}`}
                aria-current={isActive ? 'location' : undefined}
              >
                <span className="nav-index">{item.index}</span>
                <span>{item.label}</span>

                {isActive && (
                  <motion.span
                    layoutId="active-nav-indicator"
                    className="nav-active-bar"
                    transition={{
                      type: 'spring',
                      stiffness: 360,
                      damping: 30,
                    }}
                  />
                )}
              </a>
            )
          })}

          <button
            type="button"
            className="desktop-nav-link digital-world-link"
            onClick={openWorld}
          >
            <span aria-hidden="true">✦</span>
            <span>Digital World</span>
          </button>
        </nav>

        <div className="header-actions">
          <button
            type="button"
            className="theme-toggle"
            onClick={onToggleTheme}
            aria-label={
              theme === 'dark'
                ? 'Switch to light theme'
                : 'Switch to dark theme'
            }
            aria-pressed={theme === 'light'}
            title={
              theme === 'dark'
                ? 'Switch to light theme'
                : 'Switch to dark theme'
            }
          >
            {theme === 'dark' ? (
              <SunIcon size={15} />
            ) : (
              <MoonIcon size={15} />
            )}
            <span className="theme-toggle-label">
              {theme === 'dark' ? 'Light' : 'Dark'}
            </span>
          </button>

          <button
            className="menu-toggle"
            type="button"
            aria-label={
              menuOpen ? 'Close navigation menu' : 'Open navigation menu'
            }
            aria-expanded={menuOpen}
            aria-controls="primary-navigation"
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span />
            <span />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="primary-navigation"
            className="nav-curtain"
            initial={{ opacity: 0, clipPath: 'inset(0 0 100% 0)' }}
            animate={{ opacity: 1, clipPath: 'inset(0 0 0% 0)' }}
            exit={{ opacity: 0, clipPath: 'inset(0 0 100% 0)' }}
            transition={{
              duration: 0.38,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            <div className="nav-curtain-inner">
              <div className="nav-curtain-top">
                <span className="curtain-eyebrow">
                  INDEX // MELAT — BEYOND THE CODE
                </span>

                <button
                  type="button"
                  className="curtain-close"
                  onClick={closeMenu}
                  aria-label="Close full-screen navigation"
                >
                  <CloseIcon size={20} />
                </button>
              </div>

              <nav
                className="primary-navigation is-open"
                aria-label="Full-screen navigation"
              >
                {navigation.map((item, idx) => {
                  const sectionId = item.href.slice(1)
                  const isActive = activeSection === sectionId

                  return (
                    <motion.a
                      key={item.href}
                      href={item.href}
                      onClick={closeMenu}
                      className={isActive ? 'is-active' : undefined}
                      aria-current={isActive ? 'location' : undefined}
                      initial={{ opacity: 0, y: 18 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        delay: 0.06 + idx * 0.045,
                        duration: 0.35,
                      }}
                    >
                      <span className="curtain-num">{item.index}</span>
                      <span className="curtain-label">{item.label}</span>
                      <ArrowIcon diagonal />
                    </motion.a>
                  )
                })}

                <motion.button
                  type="button"
                  className="digital-world-mobile-link"
                  onClick={openWorld}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    delay: 0.06 + navigation.length * 0.045,
                    duration: 0.35,
                  }}
                >
                  <span className="curtain-num">✦</span>
                  <span className="curtain-label">Digital World</span>
                  <ArrowIcon diagonal />
                </motion.button>
              </nav>

              <div className="nav-curtain-footer">
                <a href={`mailto:${identity.email}`}>
                  {identity.email}
                </a>

                <div className="curtain-socials">
                  <a
                    href={identity.github}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <GitHubIcon size={16} />
                    <span>GitHub</span>
                  </a>

                  <a
                    href={identity.linkedin}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <LinkedInIcon size={16} />
                    <span>LinkedIn</span>
                  </a>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
