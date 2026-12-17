import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import emailjs from '@emailjs/browser'
import ContactForm from './ContactForm.jsx'

vi.mock('@emailjs/browser', () => ({
  default: {
    send: vi.fn(),
  },
}))

describe('ContactForm delivery', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.unstubAllEnvs()
  })

  it('validates required fields before attempting delivery', () => {
    render(<ContactForm />)
    const form = screen.getByRole('button', { name: /send message/i }).closest('form')
    const validity = vi.spyOn(HTMLFormElement.prototype, 'reportValidity').mockReturnValue(false)
    fireEvent.submit(form)
    expect(validity).toHaveBeenCalled()
    expect(emailjs.send).not.toHaveBeenCalled()
    validity.mockRestore()
  })

  it('rejects invalid email addresses before attempting delivery', () => {
    render(<ContactForm />)
    const form = screen.getByRole('button', { name: /send message/i }).closest('form')
    fireEvent.change(screen.getByLabelText(/name/i), { target: { value: 'A Visitor' } })
    fireEvent.change(screen.getByLabelText(/email/i), { target: { value: 'not-an-email' } })
    fireEvent.change(screen.getByLabelText(/subject/i), { target: { value: 'Portfolio question' } })
    fireEvent.change(screen.getByLabelText(/message/i), { target: { value: 'Hello Melat' } })
    const validity = vi.spyOn(HTMLFormElement.prototype, 'reportValidity').mockReturnValue(false)

    fireEvent.submit(form)

    expect(validity).toHaveBeenCalled()
    expect(emailjs.send).not.toHaveBeenCalled()
    validity.mockRestore()
  })

  it('shows an error when EmailJS environment variables are missing', async () => {
    vi.stubEnv('VITE_EMAILJS_SERVICE_ID', '')
    vi.stubEnv('VITE_EMAILJS_TEMPLATE_ID', '')
    vi.stubEnv('VITE_EMAILJS_PUBLIC_KEY', '')
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
    const user = userEvent.setup()
    render(<ContactForm />)

    await user.type(screen.getByLabelText(/name/i), 'A Visitor')
    await user.type(screen.getByLabelText(/email/i), 'visitor@example.com')
    await user.type(screen.getByLabelText(/subject/i), 'Portfolio question')
    await user.type(screen.getByLabelText(/message/i), 'Hello Melat')
    await user.click(screen.getByRole('button', { name: /send message/i }))

    expect(screen.getByRole('status')).toHaveTextContent(
      'Thank you for contacting me. Your message could not be submitted right now. Please try again later.'
    )
    expect(screen.getByRole('status')).not.toHaveTextContent(/VITE_EMAILJS/)
    expect(consoleError).toHaveBeenCalledWith(
      '[EmailJS] Missing Vite environment variables:',
      ['VITE_EMAILJS_SERVICE_ID', 'VITE_EMAILJS_TEMPLATE_ID', 'VITE_EMAILJS_PUBLIC_KEY']
    )
    expect(emailjs.send).not.toHaveBeenCalled()
    consoleError.mockRestore()
  })

  it('shows success only after EmailJS confirms delivery', async () => {
    vi.stubEnv('VITE_EMAILJS_SERVICE_ID', 'service-test')
    vi.stubEnv('VITE_EMAILJS_TEMPLATE_ID', 'template-test')
    vi.stubEnv('VITE_EMAILJS_PUBLIC_KEY', 'public-test')
    emailjs.send.mockResolvedValue({ status: 200, text: 'OK' })
    const user = userEvent.setup()
    render(<ContactForm />)

    await user.type(screen.getByLabelText(/name/i), 'A Visitor')
    await user.type(screen.getByLabelText(/email/i), 'visitor@example.com')
    await user.type(screen.getByLabelText(/subject/i), 'Portfolio question')
    await user.type(screen.getByLabelText(/message/i), 'Hello Melat')
    await user.click(screen.getByRole('button', { name: /send message/i }))

    expect(await screen.findByText('Thank you! Your message has been sent successfully.')).toBeInTheDocument()
    expect(emailjs.send).toHaveBeenCalledWith(
      'service-test',
      'template-test',
      expect.objectContaining({
        from_name: 'A Visitor',
        from_email: 'visitor@example.com',
        reply_to: 'visitor@example.com',
        subject: 'Portfolio question',
        message: 'Hello Melat',
      }),
      { publicKey: 'public-test' }
    )
  })

  it('shows a friendly failure message and logs the actual EmailJS rejection', async () => {
    vi.stubEnv('VITE_EMAILJS_SERVICE_ID', 'service-test')
    vi.stubEnv('VITE_EMAILJS_TEMPLATE_ID', 'template-test')
    vi.stubEnv('VITE_EMAILJS_PUBLIC_KEY', 'public-test')
    const error = { status: 400, text: 'The service ID is invalid' }
    emailjs.send.mockRejectedValue(error)
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
    const user = userEvent.setup()
    render(<ContactForm />)

    await user.type(screen.getByLabelText(/name/i), 'A Visitor')
    await user.type(screen.getByLabelText(/email/i), 'visitor@example.com')
    await user.type(screen.getByLabelText(/subject/i), 'Portfolio question')
    await user.type(screen.getByLabelText(/message/i), 'Hello Melat')
    await user.click(screen.getByRole('button', { name: /send message/i }))

    expect(
      await screen.findByText('Thank you for contacting me. Your message could not be submitted right now. Please try again later.')
    ).toBeInTheDocument()
    expect(screen.queryByText('The service ID is invalid')).not.toBeInTheDocument()
    expect(consoleError).toHaveBeenNthCalledWith(1, '[EmailJS] Full error:', error)
    expect(consoleError).toHaveBeenNthCalledWith(2, '[EmailJS] Status:', 400)
    expect(consoleError).toHaveBeenNthCalledWith(3, '[EmailJS] Text:', 'The service ID is invalid')
    consoleError.mockRestore()
  })

  it('prevents duplicate submissions while EmailJS is sending', async () => {
    vi.stubEnv('VITE_EMAILJS_SERVICE_ID', 'service-test')
    vi.stubEnv('VITE_EMAILJS_TEMPLATE_ID', 'template-test')
    vi.stubEnv('VITE_EMAILJS_PUBLIC_KEY', 'public-test')
    let resolveSend
    emailjs.send.mockImplementation(
      () => new Promise((resolve) => {
        resolveSend = resolve
      })
    )
    const user = userEvent.setup()
    render(<ContactForm />)

    await user.type(screen.getByLabelText(/name/i), 'A Visitor')
    await user.type(screen.getByLabelText(/email/i), 'visitor@example.com')
    await user.type(screen.getByLabelText(/subject/i), 'Portfolio question')
    await user.type(screen.getByLabelText(/message/i), 'Hello Melat')
    const form = screen.getByRole('button', { name: /send message/i }).closest('form')
    await user.click(screen.getByRole('button', { name: /send message/i }))

    expect(screen.getByRole('button', { name: /sending/i })).toBeDisabled()
    fireEvent.submit(form)
    expect(emailjs.send).toHaveBeenCalledTimes(1)

    resolveSend({ status: 200, text: 'OK' })
    expect(await screen.findByText('Thank you! Your message has been sent successfully.')).toBeInTheDocument()
  })
})
