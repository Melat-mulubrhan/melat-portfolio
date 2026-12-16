import { useState } from 'react'
import { motion } from 'motion/react'
import { identity } from '../data/portfolio.js'
import SectionHeading from '../components/SectionHeading.jsx'
import ContactForm from '../components/ContactForm.jsx'
import {
  ArrowIcon,
  CheckIcon,
  CopyIcon,
  GitHubIcon,
  LinkedInIcon,
  MailIcon,
  PhoneIcon
} from '../components/Icons.jsx'

export default function Contact() {
  const [copied, setCopied] = useState(false)

  async function handleCopyEmail() {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(identity.email)
      }
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2400)
    } catch {
      setCopied(false)
    }
  }

  return (
    <section
      className="contact-section section-shell section-space"
      id="contact"
      aria-labelledby="contact-title"
    >
      <motion.div
        className="contact-intro"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.5 }}
      >
        <SectionHeading
          eyebrow="Let’s connect"
          title="Open to build,"
          accentTitle="learn, and ship."
          description="Available for software engineering internships, collaborative web projects, and conversations about frontend or full-stack work."
          number="06"
          headingId="contact-title"
        />

        <div className="contact-details">
          <p className="contact-small-heading">DIRECT CHANNELS</p>

          <div className="contact-option">
            <span className="contact-option-icon" aria-hidden="true">
              <MailIcon size={16} />
            </span>
            <div className="contact-option-meta">
              <strong>Email</strong>
              <small>{identity.email}</small>
            </div>
            <div className="contact-option-actions">
              <button
                type="button"
                className="copy-button"
                onClick={handleCopyEmail}
                aria-label="Copy email address"
              >
                {copied ? <CheckIcon size={13} /> : <CopyIcon size={13} />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
              <a className="option-link" href={`mailto:${identity.email}`}>
                <span>Email me</span>
                <ArrowIcon diagonal />
              </a>
            </div>
          </div>

          <div className="contact-option">
            <span className="contact-option-icon" aria-hidden="true">
              <PhoneIcon size={16} />
            </span>
            <div className="contact-option-meta">
              <strong>Phone</strong>
              <small>{identity.phone}</small>
            </div>
            <div className="contact-option-actions">
              <a className="option-link" href={identity.phoneHref}>
                <span>Call Melat</span>
                <ArrowIcon diagonal />
              </a>
            </div>
          </div>

          <div className="contact-option">
            <span className="contact-option-icon" aria-hidden="true">
              <GitHubIcon size={16} />
            </span>
            <div className="contact-option-meta">
              <strong>GitHub</strong>
              <small>{identity.githubHandle}</small>
            </div>
            <div className="contact-option-actions">
              <a
                className="option-link"
                href={identity.github}
                target="_blank"
                rel="noreferrer"
              >
                <span>View profile</span>
                <ArrowIcon diagonal />
              </a>
            </div>
          </div>

          <div className="contact-option">
            <span className="contact-option-icon" aria-hidden="true">
              <LinkedInIcon size={16} />
            </span>
            <div className="contact-option-meta">
              <strong>LinkedIn</strong>
              <small>{identity.linkedinLabel}</small>
            </div>
            <div className="contact-option-actions">
              <a
                className="option-link"
                href={identity.linkedin}
                target="_blank"
                rel="noreferrer"
              >
                <span>Connect</span>
                <ArrowIcon diagonal />
              </a>
            </div>
          </div>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.5, delay: 0.1 }}
      >
        <ContactForm />
      </motion.div>
    </section>
  )
}
