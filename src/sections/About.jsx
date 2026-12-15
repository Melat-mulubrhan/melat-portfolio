import { motion } from 'motion/react'
import { aboutContent } from '../data/portfolio.js'
import SectionHeading from '../components/SectionHeading.jsx'
import { ArrowIcon } from '../components/Icons.jsx'

export default function About() {
  return (
    <section
      className="about-section section-shell section-space"
      id="about"
      aria-labelledby="about-title"
    >
      <SectionHeading
        eyebrow="Who I am"
        title="Software engineering student,"
        accentTitle="hands-on builder."
        number="01"
        headingId="about-title"
      />

      <div className="about-layout">
        <motion.div
          className="about-lead-column"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55 }}
        >
          <p className="about-lead">{aboutContent.lead}</p>
          <a className="text-link" href="#journey">
            <span>Follow my journey</span>
            <ArrowIcon diagonal />
          </a>
        </motion.div>

        <motion.div
          className="about-detail"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55, delay: 0.1 }}
        >
          {aboutContent.paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </motion.div>
      </div>

      <div className="about-strip">
        {aboutContent.highlights.map((item, idx) => (
          <motion.div
            className="strip-item"
            key={item.index}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, delay: idx * 0.08 }}
          >
            <span className="strip-number">{item.index}</span>
            <div>
              <span className="strip-label">{item.label}</span>
              <strong className="strip-value">{item.value}</strong>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  )
}
