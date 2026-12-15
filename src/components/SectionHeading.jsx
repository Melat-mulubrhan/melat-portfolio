import { motion } from 'motion/react'

export default function SectionHeading({
  eyebrow,
  title,
  accentTitle,
  description,
  number,
  headingId
}) {
  return (
    <motion.div
      className="section-heading"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="section-heading-copy">
        {eyebrow && (
          <p className="eyebrow">
            <span className="eyebrow-rule" aria-hidden="true" />
            {number && <span className="eyebrow-code">CHAPTER {number} /</span>}
            <span>{eyebrow}</span>
          </p>
        )}
        <h2 id={headingId}>
          {title}
          {accentTitle ? (
            <>
              {' '}
              <em>{accentTitle}</em>
            </>
          ) : null}
        </h2>
        {description && <p className="section-description">{description}</p>}
      </div>
      {number && (
        <span className="section-number" aria-hidden="true">
          {number}
        </span>
      )}
    </motion.div>
  )
}
