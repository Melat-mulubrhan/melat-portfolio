import { fireEvent, render, screen, waitForElementToBeRemoved, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, onTestFinished, vi } from 'vitest'
import App from './App.jsx'

vi.mock('./components/digital-world/DigitalWorld.jsx', () => ({
  default: ({ title, onExit, exitLabel }) => (
    <section role="application" aria-label={title}>
      <h2>Developer Universe</h2>
      <button type="button" onClick={onExit}>{exitLabel}</button>
    </section>
  ),
}))

describe('MELAT — Beyond the Code Portfolio', () => {
  it('renders identity, storytelling chapters, real links, and all five projects', () => {
    render(<App />)

    expect(screen.getByText('Melat Mulubrhan', { selector: 'p.hero-name' })).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: /melat beyond the code\./i })
    ).toBeInTheDocument()

    expect(screen.getByRole('link', { name: /view projects/i })).toHaveAttribute('href', '#projects')
    expect(screen.getByRole('link', { name: /contact me/i })).toHaveAttribute('href', '#contact')
    expect(screen.getByRole('button', { name: /explore digital world/i })).toBeInTheDocument()

    const githubLinks = screen.getAllByRole('link', { name: /github/i })
    expect(
      githubLinks.some((link) => link.getAttribute('href') === 'https://github.com/Melat-mulubrhan')
    ).toBe(true)

    const linkedinLinks = screen.getAllByRole('link', { name: /linkedin/i })
    expect(
      linkedinLinks.some(
        (link) => link.getAttribute('href') === 'https://linkedin.com/in/melat-mulubrhan-557605448'
      )
    ).toBe(true)

    for (const projectName of [
      'GooMel',
      'Nardis Shop',
      'Summer Tutor',
      'Pink Fashion',
      'Personal Portfolio'
    ]) {
      expect(screen.getByRole('heading', { name: projectName })).toBeInTheDocument()
    }

    for (const category of [
      'Frontend development',
      'Backend development',
      'Programming languages',
      'Databases',
      'Development tools'
    ]) {
      expect(screen.getByRole('heading', { name: category })).toBeInTheDocument()
    }

    expect(screen.getByText("Nardos Shop (Nardi's Shop)")).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /email me/i })).toHaveAttribute(
      'href',
      'mailto:melhadiya10@gmail.com'
    )
    expect(screen.getByText('+251978908014')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /call melat/i })).toHaveAttribute(
      'href',
      'tel:+251978908014'
    )
  })

  it('opens the existing Digital World experience from the Hero action', async () => {
    const user = userEvent.setup()
    render(<App />)
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {})

    await user.click(screen.getByRole('button', { name: /explore digital world/i }))

    expect(await screen.findByRole('application', { name: /my digital world/i })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Developer Universe' })).toBeInTheDocument()
    scrollTo.mockRestore()
  })

  it('toggles between dark and light themes and persists choice', async () => {
    const user = userEvent.setup()
    render(<App />)

    const toggle = screen.getByRole('button', { name: /switch to light theme/i })
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark')

    await user.click(toggle)
    expect(document.documentElement.getAttribute('data-theme')).toBe('light')
    expect(localStorage.getItem('melat-theme')).toBe('light')

    await user.click(screen.getByRole('button', { name: /switch to dark theme/i }))
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark')
  })

  it('switches interactive journey milestones and opens related case study', async () => {
    const user = userEvent.setup()
    render(<App />)

    const journeyTabs = screen.getByRole('tablist', { name: /development journey milestones/i })
    await user.click(within(journeyTabs).getByRole('tab', { name: /full-stack databases/i }))

    const heading = await screen.findByRole(
      'heading',
      { name: /full-stack databases & commerce/i },
      { timeout: 10000 }
    )
    expect(heading).toBeInTheDocument()

    const panel = screen.getByRole('tabpanel')
    await user.click(within(panel).getByRole('button', { name: /inspect related project/i }))
    const dialog = await screen.findByRole('dialog')
    expect(within(dialog).getByRole('heading', { name: 'Nardis Shop' })).toBeInTheDocument()

    await user.click(within(dialog).getByRole('button', { name: /close project details/i }))
    await waitForElementToBeRemoved(() => screen.queryByRole('dialog'))
  })

  it('filters projects and opens/closes the interactive case study modal', async () => {
    const user = userEvent.setup()
    render(<App />)

    const filterGroup = screen.getByRole('group', { name: /filter projects by category/i })
    await user.click(within(filterGroup).getByRole('button', { name: /full-stack/i }))

    expect(screen.getByRole('heading', { name: 'Nardis Shop' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Summer Tutor' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Pink Fashion' })).not.toBeInTheDocument()

    await user.click(within(filterGroup).getByRole('button', { name: /^all/i }))
    const detailButtons = screen.getAllByRole('button', { name: /view project details/i })
    await user.click(detailButtons[0])

    const dialog = await screen.findByRole('dialog')
    expect(within(dialog).getByRole('heading', { name: 'GooMel' })).toBeInTheDocument()
    expect(within(dialog).getByRole('heading', { name: 'Architecture' })).toBeInTheDocument()

    await user.click(within(dialog).getByRole('button', { name: /close project details/i }))
    await waitForElementToBeRemoved(() => screen.queryByRole('dialog'))
  })

  it('opens and closes the full-screen navigation curtain', async () => {
    const user = userEvent.setup()
    render(<App />)

    const toggle = screen.getByRole('button', { name: 'Open navigation menu' })
    await user.click(toggle)
    expect(toggle).toHaveAttribute('aria-expanded', 'true')

    const curtainNav = await screen.findByRole('navigation', { name: 'Full-screen navigation' })
    await user.click(within(curtainNav).getByRole('link', { name: /work/i }))
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
  })

  it('validates required contact fields and reports missing EmailJS configuration', async () => {
    vi.stubEnv('VITE_EMAILJS_SERVICE_ID', '')
    vi.stubEnv('VITE_EMAILJS_TEMPLATE_ID', '')
    vi.stubEnv('VITE_EMAILJS_PUBLIC_KEY', '')
    onTestFinished(() => vi.unstubAllEnvs())
    const user = userEvent.setup()
    render(<App />)

    const form = screen.getByRole('button', { name: /send message/i }).closest('form')
    const validity = vi.spyOn(HTMLFormElement.prototype, 'reportValidity').mockReturnValue(false)
    fireEvent.submit(form)
    expect(validity).toHaveBeenCalled()
    validity.mockRestore()

    await user.type(within(form).getByLabelText(/name/i), 'A Visitor')
    await user.type(within(form).getByLabelText(/email/i), 'visitor@example.com')
    await user.type(within(form).getByLabelText(/subject/i), 'Internship inquiry')
    await user.type(within(form).getByLabelText(/message/i), 'Hello Melat')
    await user.click(screen.getByRole('button', { name: /send message/i }))

    expect(screen.getByRole('status')).toHaveTextContent(/could not be submitted right now/i)
    expect(screen.getByRole('status')).not.toHaveTextContent(/VITE_EMAILJS/)
    expect(screen.getByRole('status')).not.toHaveTextContent(/sent successfully/i)
  })
})
