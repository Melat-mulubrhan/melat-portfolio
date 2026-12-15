import { useState } from 'react'
import { motion } from 'motion/react'
import { skillCategories } from '../data/portfolio.js'
import SectionHeading from '../components/SectionHeading.jsx'
import { SkillCategoryIcon } from '../components/Icons.jsx'

export default function Skills() {
  const [activeCategory, setActiveCategory] = useState('all')

  const visibleCategories =
    activeCategory === 'all'
      ? skillCategories
      : skillCategories.filter((cat) => cat.id === activeCategory)

  return (
    <section
      className="skills-section section-shell section-space"
      id="skills"
      aria-labelledby="skills-title"
    >
      <SectionHeading
        eyebrow="My skills"
        title="Technologies across"
        accentTitle="the full stack."
        description="A clear view of the frontend, backend, languages, databases, and tools I use in real builds."
        number="04"
        headingId="skills-title"
      />

      <div className="skill-tabs" role="group" aria-label="Filter skill categories">
        <button
          type="button"
          className={`filter-pill${activeCategory === 'all' ? ' is-active' : ''}`}
          aria-pressed={activeCategory === 'all'}
          onClick={() => setActiveCategory('all')}
        >
          All categories
        </button>
        {skillCategories.map((category) => (
          <button
            key={category.id}
            type="button"
            className={`filter-pill${activeCategory === category.id ? ' is-active' : ''}`}
            aria-pressed={activeCategory === category.id}
            onClick={() => setActiveCategory(category.id)}
          >
            {category.title}
          </button>
        ))}
      </div>

      <div className="skills-grid">
        {visibleCategories.map((category, idx) => (
          <motion.article
            layout
            className="skill-card"
            key={category.id}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, delay: idx * 0.06 }}
          >
            <div className="skill-card-head">
              <span className="skill-number">{category.number}</span>
              <span className="skill-icon-box">
                <SkillCategoryIcon category={category.id} />
              </span>
            </div>

            <h3>{category.title}</h3>
            <p>{category.description}</p>

            <ul className="skill-tags" aria-label={`${category.title} technologies`}>
              {category.skills.map((skill) => (
                <li key={skill}>{skill}</li>
              ))}
            </ul>
          </motion.article>
        ))}
      </div>
    </section>
  )
}
