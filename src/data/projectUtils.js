export const DEFAULT_GAME_MAP = {
  width: 1680,
  height: 1080,
  padding: 150,
  hubX: 840,
  hubY: 540,
  minDistance: 210,
  ellipseRx: 560,
  ellipseRy: 350
}

export const DEFAULT_GAME_THEME = 'atelier'

export function getProjectCategories(projectList) {
  const seen = new Set()
  const categories = []
  for (const project of projectList) {
    if (project.category && !seen.has(project.category)) {
      seen.add(project.category)
      categories.push(project.category)
    }
  }
  return ['All', ...categories]
}

export function getDiscoverableProjects(projectList) {
  return projectList.filter((project) => project.featured !== false)
}

export function validateProjects(projectList) {
  const errors = []
  const ids = new Set()

  if (!Array.isArray(projectList) || projectList.length === 0) {
    errors.push('Project list is empty.')
    return { ok: false, errors }
  }

  projectList.forEach((project, index) => {
    const label = project?.id || ('index ' + index)
    if (!project?.id || typeof project.id !== 'string') {
      errors.push('Project at ' + label + ' is missing a valid id.')
    } else if (ids.has(project.id)) {
      errors.push('Duplicate project id: ' + project.id)
    } else {
      ids.add(project.id)
    }

    if (!project?.name || !String(project.name).trim()) {
      errors.push('Project ' + label + ' is missing a name.')
    }

    if (!Array.isArray(project?.screenshots) || project.screenshots.length < 1) {
      errors.push('Project ' + label + ' needs at least one screenshot.')
    } else {
      project.screenshots.forEach((shot, shotIndex) => {
        if (!shot?.src) {
          errors.push('Project ' + label + ' screenshot ' + shotIndex + ' is missing src.')
        }
      })
    }
  })

  return { ok: errors.length === 0, errors }
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value))
}

function clampToMap(x, y, map) {
  return {
    x: clamp(x, map.padding, map.width - map.padding),
    y: clamp(y, map.padding, map.height - map.padding)
  }
}

function distance(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y)
}

function collides(point, occupied, minDistance) {
  return occupied.some((other) => distance(point, other) < minDistance)
}

function isUsablePosition(x, y, occupied, map) {
  const clamped = clampToMap(x, y, map)
  if (Math.abs(clamped.x - x) > 1 || Math.abs(clamped.y - y) > 1) return false
  if (collides(clamped, occupied, map.minDistance)) return false
  return true
}

function spiralSearch(startX, startY, occupied, map) {
  const origin = clampToMap(startX, startY, map)
  if (isUsablePosition(origin.x, origin.y, occupied, map)) return origin

  const step = 28
  for (let ring = 1; ring <= 48; ring += 1) {
    const count = ring * 8
    for (let i = 0; i < count; i += 1) {
      const angle = (i / count) * Math.PI * 2
      const x = origin.x + Math.cos(angle) * ring * step
      const y = origin.y + Math.sin(angle) * ring * step
      if (isUsablePosition(x, y, occupied, map)) {
        return clampToMap(x, y, map)
      }
    }
  }

  return origin
}

function hasManualPosition(location) {
  return Number.isFinite(location && location.x) && Number.isFinite(location && location.y)
}

export function layoutGameLocations(projectList, map = DEFAULT_GAME_MAP) {
  const discoverable = getDiscoverableProjects(projectList)
  const occupied = [{ x: map.hubX, y: map.hubY }]
  const resolvedById = new Map()

  const pinned = discoverable.filter((project) => hasManualPosition(project.gameLocation))
  const unpinned = discoverable.filter((project) => !hasManualPosition(project.gameLocation))

  pinned.forEach((project) => {
    const theme = (project.gameLocation && project.gameLocation.theme) || DEFAULT_GAME_THEME
    const placed = spiralSearch(project.gameLocation.x, project.gameLocation.y, occupied, map)
    occupied.push(placed)
    resolvedById.set(project.id, { theme: theme, x: placed.x, y: placed.y })
  })

  unpinned.forEach((project, index) => {
    const total = unpinned.length || 1
    const angle = -Math.PI / 2 + (index / total) * Math.PI * 2
    const ringX = map.hubX + Math.cos(angle) * map.ellipseRx
    const ringY = map.hubY + Math.sin(angle) * map.ellipseRy
    const placed = spiralSearch(ringX, ringY, occupied, map)
    occupied.push(placed)
    resolvedById.set(project.id, {
      theme: (project.gameLocation && project.gameLocation.theme) || DEFAULT_GAME_THEME,
      x: placed.x,
      y: placed.y
    })
  })

  return projectList.map((project) => {
    const resolved = resolvedById.get(project.id)
    if (!resolved) {
      return Object.assign({}, project, {
        gameLocation: {
          theme: (project.gameLocation && project.gameLocation.theme) || DEFAULT_GAME_THEME,
          x: project.gameLocation && project.gameLocation.x != null ? project.gameLocation.x : null,
          y: project.gameLocation && project.gameLocation.y != null ? project.gameLocation.y : null
        }
      })
    }
    return Object.assign({}, project, { gameLocation: resolved })
  })
}
