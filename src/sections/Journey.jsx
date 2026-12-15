import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { journeyMilestones } from '../data/portfolio.js'
import SectionHeading from '../components/SectionHeading.jsx'
import { ArrowIcon } from '../components/Icons.jsx'

export default function Journey({ onSelectProjectById }) {
  const [activeIndex, setActiveIndex] = useState(0)
  const activeMilestone = journeyMilestones[activeIndex]

  return (
    <section
      className="journey-section section-shell section-space"
      id="journey"
      aria-labelledby="journey-title"
    >
      <SectionHeading
        eyebrow="My journey"
        title="From static pages to"
        accentTitle="engineered systems."
        description="Select a chapter along the progression to explore my studies at ASTU and the projects built at each stage."
        number="02"
        headingId="journey-title"
      />

      <div className="journey-editorial">
        <div className="journey-rail" role="tablist" aria-label="Development journey milestones">
          {journeyMilestones.map((milestone, index) => {
            const isSelected = index === activeIndex
            return (
              <button
                key={milestone.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                className={`journey-step-tab${isSelected ? ' is-active' : ''}`}
                onClick={() => setActiveIndex(index)}
              >
                <span className="step-tab-num">{milestone.step}</span>
                <span className="step-tab-body">
                  <span className="step-tab-period">{milestone.period}</span>
                  <span className="step-tab-title">{milestone.title}</span>
                </span>
                {isSelected && (
                  <motion.span
                    layoutId="journey-active-bar"
                    className="step-active-bar"
                    transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                  />
                )}
              </button>
            )
          })}
        </div>

        <div className="journey-stage">
          <AnimatePresence mode="wait">
            <motion.article
              key={activeMilestone.id}
              role="tabpanel"
              className="journey-stage-card"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="stage-card-head">
                <span className="stage-watermark" aria-hidden="true">
                  {activeMilestone.step}
                </span>
                <div className="stage-badges">
                  <span className="journey-period">{activeMilestone.period}</span>
                  <span className="journey-tag">{activeMilestone.tag}</span>
                </div>
              </div>

              <h3>{activeMilestone.title}</h3>
              <p className="stage-summary">{activeMilestone.summary}</p>

              <div className="stage-artifact-box">
                <span className="artifact-kicker">MILESTONE OUTPUT</span>
                <p>{activeMilestone.artifact}</p>
              </div>

              <div className="stage-footer">
                <div className="stage-pager">
                  <button
                    type="button"
                    className="pager-btn"
                    onClick={() =>
                      setActiveIndex(
                        (prev) => (prev - 1 + journeyMilestones.length) % journeyMilestones.length
                      )
                    }
                    aria-label="Previous journey milestone"
                  >
                    Previous
                  </button>
                  <span className="pager-count">
                    {activeMilestone.step} / 0{journeyMilestones.length}
                  </span>
                  <button
                    type="button"
                    className="pager-btn"
                    onClick={() =>
                      setActiveIndex((prev) => (prev + 1) % journeyMilestones.length)
                    }
                    aria-label="Next journey milestone"
                  >
                    Next
                  </button>
                </div>

                {activeMilestone.projectRef && onSelectProjectById && (
                  <button
                    type="button"
                    className="inline-action"
                    onClick={() => onSelectProjectById(activeMilestone.projectRef)}
                  >
                    <span>Inspect related project</span>
                    <ArrowIcon diagonal />
                  </button>
                )}
              </div>
            </motion.article>
          </AnimatePresence>
        </div>
      </div>
    </section>
  )
}
