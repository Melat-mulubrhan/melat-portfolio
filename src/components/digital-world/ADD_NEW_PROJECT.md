# Adding a project to the Digital World

All projects live in **one array**: `worldProjects.js`. Buildings, positions,
streets, signs, the mini-map and the project list are generated from it.
You never edit coordinates.

## Steps

1. Open `src/components/digital-world/worldProjects.js`.
2. Add an object to `WORLD_PROJECTS`.
3. Pick one of the five themes.
4. Save. The building appears in that theme's district.

```js
{
  id: 'my-project',            // optional but recommended; never change it later
  theme: 'atelier',            // restaurant | boutique | atelier | academy | studio
  title: 'Your real project title',
  buildingName: 'Short sign',  // optional, max ~22 characters are shown
  summary: 'One or two sentences you wrote.',
  description: 'Longer text.\n\nA blank line starts a new paragraph.',
  tags: ['React', 'Node.js'],
  links: [{ label: 'Live site', url: 'https://your-real-url.example' }],
  image: { src: '/your-real-screenshot.png', alt: 'What the screenshot shows' },
  year: 2026,
  role: 'Your role',
}
```

Only `title` and `theme` are required. Leave out anything you don't have;
the panel simply shows less. Nothing is invented for you.

## Field reference

| Field | Required | Notes |
|---|---|---|
| `theme` | yes | `restaurant`, `boutique`, `atelier`, `academy` or `studio`. Anything else is skipped with a console warning in dev. |
| `title` | yes | Shown in the panel, prompt and project list. |
| `id` | no | Used to save "visited" progress. Defaults to a slug of the title. **Changing it resets that project's visited state.** Duplicates are auto-renamed. |
| `buildingName` | no | Text on the sign above the door. Defaults to `title`. |
| `summary`, `description` | no | Plain text. `description` supports blank-line paragraphs. |
| `tags` | no | Array of strings. |
| `links` | no | `{ label, url }`. Allowed: `https://`, `http://`, `mailto:`, `/relative`, `#anchor`. Anything else is dropped. |
| `image` | no | `{ src, alt }`. Use a real file from your project (`/public` path or an imported asset URL). |
| `year`, `role` | no | Shown as a small line under the title. |
| `hidden` | no | `true` hides the project without deleting it. |

## Where a project appears

- The theme chooses the district (the five themes are five districts around the town square).
- Order inside a district follows array order: left to right, then next row.
- Up to 3 buildings per row. 4 projects make a 2 x 2 block, 5 to 6 make 3 + 2/3, and so on.
- The whole map grows automatically when a district gets more rows.
- A theme with no projects shows a "Coming soon" lot.

## Removing / reordering

- Remove: delete the object, or set `hidden: true`.
- Reorder: move the object up or down in the array.
- Saved progress for removed ids is ignored automatically.

## Using the data you already have

If your portfolio already has a projects array, map it instead of copying
(you decide each theme; the game does not guess):

```js
import { myExistingProjects } from '../../data/projects'; // your own file

const THEME_BY_ID = {
  // 'your-project-id': 'restaurant',
};

export const WORLD_PROJECTS = myExistingProjects
  .filter((p) => THEME_BY_ID[p.id])
  .map((p) => ({
    id: p.id,
    theme: THEME_BY_ID[p.id],
    title: p.title,
    summary: p.summary,
    links: p.url ? [{ label: 'Live site', url: p.url }] : [],
  }));
```

## Mounting the world

```jsx
import DigitalWorld from './components/digital-world/DigitalWorld.jsx';
import { WORLD_PROJECTS } from './components/digital-world/worldProjects.js';

<DigitalWorld
  projects={WORLD_PROJECTS}
  title="My Digital World"
  height="80vh"            // any CSS height; the parent needs a width
  onExit={() => {/* e.g. navigate('/') */}}
/>
```

Useful props: `onOpenProject(project)` (routing/analytics), `renderProject`
(your own panel body), `showPanel={false}` (only fire `onOpenProject`),
`touchControls` (`'auto' | true | false`), `storageKey`, `persist`,
`playerColor`.

## Integration info needed (only if you want me to wire it up)

The world is standalone, so none of this is needed to run it. To connect it
to your portfolio, tell me:

1. React version (the code needs 18+) and whether you use TypeScript.
2. Router (React Router, TanStack, none) and which route or section should host the world.
3. Where your real project data lives and its field names, so I can write the mapping.
4. Whether each project has its own detail page or modal (use `onOpenProject`).
5. Your global CSS reset and fonts (the world uses a system rounded font stack and `.dw-` classes only).
6. Light/dark theme handling, if any (the world has its own palette).

## Troubleshooting

- **Nothing shows / tiny area:** the wrapper must have a width; set `height` on the component.
- **A project is missing:** open the browser console (dev mode). Skipped entries are listed with the reason.
- **Keys scroll the page:** click the world or press Start first; keys are only captured while it has focus.
- **Player starts somewhere odd after edits:** saved position is validated; if it's blocked it falls back to the square. Use "Reset progress" to clear everything.
- **Two worlds on one page:** give each a different `storageKey`.