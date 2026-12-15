import { motion } from 'motion/react'
import { experiences } from '../data/portfolio.js'
import SectionHeading from '../components/SectionHeading.jsx'

export default function Experience() {
  return (
    <section
      className="experience-section section-shell section-space"
      id="experience"
      aria-labelledby="experience-title"
    >
      <SectionHeading
        eyebrow="Experience"
        title="Applied building &"
        accentTitle="Nardos Shop delivery."
        description="Real-world storefront, backend order workflow, and independent software development experience."
        number="05"
        headingId="experience-title"
      />

      <div className="experience-list">
        {experiences.map((exp, index) => (
          <motion.article
            className="experience-card"
            key={exp.id}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
          >
            <div className="experience-aside">
              <span className="experience-index">0{index + 1}</span>
              <span className="experience-period">{exp.period}</span>
              <span className="experience-type">{exp.type}</span>
            </div>

            <div className="experience-main">
              <div className="experience-header">
                <h3>{exp.role}</h3>
                <p className="experience-org">{exp.organization}</p>
              </div>

              <p className="experience-summary">{exp.summary}</p>

              <ul className="experience-points">
                {exp.responsibilities.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>

              <ul className="tech-pills" aria-label={`${exp.organization} technologies`}>
                {exp.stack.map((tech) => (
                  <li key={tech}>{tech}</li>
                ))}
              </ul>
            </div>
          </motion.article>
        ))}
      </div>
    </section>
  )
}
