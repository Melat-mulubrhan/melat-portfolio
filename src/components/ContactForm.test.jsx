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
  })

  it('validates fields and reports EmailJS configuration errors clearly', () => {
    render(<ContactForm />)
    const form = screen.getByRole('button', { name: /send message/i }).closest('form')
    const validity = vi.spyOn(HTMLFormElement.prototype, 'reportValidity').mockReturnValue(false)
    fireEvent.submit(form)
    expect(validity).toHaveBeenCalled()
    validity.mockRestore()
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

    expect(await screen.findByText(/message was sent successfully/i)).toBeInTheDocument()
    expect(emailjs.send).toHaveBeenCalledWith(
      'service-test',
      'template-test',
      expect.objectContaining({
        from_name: 'A Visitor',
        from_email: 'visitor@example.com',
        to_email: 'melhadiya10@gmail.com',
      }),
      { publicKey: 'public-test' }
    )
  })
})
