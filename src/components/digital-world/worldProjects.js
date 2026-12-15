/**
 * Digital World projects adapted from the portfolio's source data.
 */
import { projects as portfolioProjects } from '../../data/portfolio.js';

const PROJECT_THEMES = {
  goomel: 'restaurant',
  'pink-fashion': 'boutique',
  'nardis-shop': 'atelier',
  'summer-tutor': 'academy',
  'personal-portfolio': 'studio',
};

export const WORLD_PROJECTS = portfolioProjects
  .filter((project) => project && PROJECT_THEMES[project.id])
  .filter((project, index, list) =>
    list.findIndex((candidate) => candidate.id === project.id) === index
  )
  .map((project) => {
    const links = [];

    if (project.githubUrl) {
      links.push({ label: 'GitHub', url: project.githubUrl });
    }
    if (project.liveUrl) {
      links.push({
        label: project.liveLabel || 'Live website',
        url: project.liveUrl,
      });
    }

    const firstScreenshot = Array.isArray(project.screenshots)
      ? project.screenshots.find((screenshot) => typeof screenshot?.src === 'string' && screenshot.src.trim())
      : null;

    return {
      ...project,
      id: project.id,
      theme: PROJECT_THEMES[project.id],
      title: project.name,
      buildingName: project.name,
      summary: project.shortDescription,
      description: project.caseStudy?.overview || '',
      tags: Array.isArray(project.technologies) ? project.technologies : [],
      features: Array.isArray(project.features) ? project.features : [],
      links,
      image: firstScreenshot
        ? { src: firstScreenshot.src, alt: firstScreenshot.alt || project.name }
        : null,
      year: project.year,
    };
  });