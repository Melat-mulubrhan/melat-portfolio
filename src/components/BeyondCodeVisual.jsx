import { useRef, useState } from 'react'
import { motion, useMotionValue, useSpring, useTransform } from 'motion/react'

export default function BeyondCodeVisual() {
  const stageRef = useRef(null)
  const [hoveredNode, setHoveredNode] = useState(null)

  const pointerX = useMotionValue(0)
  const pointerY = useMotionValue(0)

  const smoothX = useSpring(pointerX, { stiffness: 120, damping: 20 })
  const smoothY = useSpring(pointerY, { stiffness: 120, damping: 20 })

  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-9, 9])
  const rotateX = useTransform(smoothY, [-0.5, 0.5], [9, -9])
  const layerShiftX = useTransform(smoothX, [-0.5, 0.5], [-12, 12])
  const layerShiftY = useTransform(smoothY, [-0.5, 0.5], [-10, 10])

  function handlePointerMove(event) {
    if (event.pointerType === 'touch') return
    const rect = stageRef.current?.getBoundingClientRect()
    if (!rect || rect.width === 0 || rect.height === 0) return
    const nx = (event.clientX - rect.left) / rect.width - 0.5
    const ny = (event.clientY - rect.top) / rect.height - 0.5
    pointerX.set(nx)
    pointerY.set(ny)
  }

  function handlePointerLeave() {
    pointerX.set(0)
    pointerY.set(0)
    setHoveredNode(null)
  }

  const nodes = [
    { id: 'ui', label: '01 · INTERFACE', x: 74, y: 82, labelX: 88, labelY: 72, anchor: 'start', tone: 'copper' },
    { id: 'api', label: '02 · LOGIC & API', x: 292, y: 128, labelX: 278, labelY: 112, anchor: 'end', tone: 'teal' },
    { id: 'data', label: '03 · DATA MODEL', x: 142, y: 272, labelX: 158, labelY: 266, anchor: 'start', tone: 'ivory' }
  ]

  return (
    <div
      ref={stageRef}
      className="beyond-visual"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <motion.div
        className="beyond-stage"
        style={{ rotateX, rotateY, transformPerspective: 900 }}
      >
        <div className="beyond-grid-plane" aria-hidden="true" />

        <motion.div
          className="beyond-layer beyond-layer--back"
          style={{ x: layerShiftX, y: layerShiftY }}
          aria-hidden="true"
        >
          <span className="layer-code">0x01 // SYSTEM ARCHITECTURE</span>
        </motion.div>

        <svg
          className="beyond-svg"
          viewBox="0 0 380 340"
          role="img"
          aria-label="Interactive geometric diagram connecting interface, logic, and data architecture"
        >
          <defs>
            <linearGradient id="copperArc" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.9" />
              <stop offset="100%" stopColor="var(--teal)" stopOpacity="0.45" />
            </linearGradient>
          </defs>

          <rect
            x="24"
            y="24"
            width="332"
            height="292"
            rx="16"
            className="bv-frame"
          />

          <line x1="24" y1="170" x2="356" y2="170" className="bv-hairline" />
          <line x1="190" y1="24" x2="190" y2="316" className="bv-hairline" />

          <motion.circle
            cx="190"
            cy="170"
            r="98"
            className="bv-orbit"
            animate={{ rotate: 360 }}
            transition={{ duration: 48, repeat: Infinity, ease: 'linear' }}
            style={{ originX: '190px', originY: '170px' }}
          />

          <circle cx="190" cy="170" r="62" className="bv-orbit bv-orbit--inner" />

          <path
            d="M74 82 Q 190 54 292 128 T 142 272 Z"
            fill="none"
            stroke="url(#copperArc)"
            strokeWidth="1.4"
          />

          <path
            d="M74 82 L 292 128 L 142 272 Z"
            className="bv-triangle"
          />

          {nodes.map((node) => {
            const active = hoveredNode === node.id
            return (
              <g
                key={node.id}
                className={`bv-node bv-node--${node.tone}${active ? ' is-active' : ''}`}
                onMouseEnter={() => setHoveredNode(node.id)}
                onMouseLeave={() => setHoveredNode(null)}
              >
                <circle cx={node.x} cy={node.y} r={active ? 18 : 13} className="bv-halo" />
                <circle cx={node.x} cy={node.y} r="5.5" className="bv-core" />
                <text
                  x={node.labelX}
                  y={node.labelY}
                  textAnchor={node.anchor}
                  className="bv-label"
                >
                  {node.label}
                </text>
              </g>
            )
          })}
        </svg>

        <div className="beyond-readout" aria-hidden="true">
          <span>
            {hoveredNode
              ? `ACTIVE NODE · ${hoveredNode.toUpperCase()}`
              : 'INTERACTIVE ARCHITECTURE · MOVE POINTER'}
          </span>
          <span>ASTU · 08.54° N</span>
        </div>
      </motion.div>
    </div>
  )
}
