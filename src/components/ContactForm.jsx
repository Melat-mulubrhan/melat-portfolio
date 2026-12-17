import { useRef, useState } from 'react'
import emailjs from '@emailjs/browser'
import { ArrowIcon } from './Icons.jsx'

const SUCCESS_MESSAGE = 'Thank you! Your message has been sent successfully.'
const FAILURE_MESSAGE =
  'Thank you for contacting me. Your message could not be submitted right now. Please try again later.'

export default function ContactForm() {
  const sendingRef = useRef(false)
  const [status, setStatus] = useState('')
  const [sending, setSending] = useState(false)
  const [statusType, setStatusType] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    if (sendingRef.current) return

    const form = event.currentTarget
    setStatus('')
    setStatusType('')

    form.querySelectorAll('[name]').forEach((field) => {
      field.setCustomValidity('')
    })

    if (!form.checkValidity()) {
      form.reportValidity()
      return
    }

    const data = new FormData(form)
    const name = String(data.get('name') || '').trim()
    const email = String(data.get('email') || '').trim()
    const subject = String(data.get('subject') || '').trim()
    const message = String(data.get('message') || '').trim()

    const requiredValues = [
      [form.elements.namedItem('name'), 'name', name],
      [form.elements.namedItem('email'), 'email', email],
      [form.elements.namedItem('subject'), 'subject', subject],
      [form.elements.namedItem('message'), 'message', message],
    ]

    const emptyField = requiredValues.find(([, , value]) => !value)
    if (emptyField) {
      emptyField[0].setCustomValidity(`Please enter ${emptyField[1]}.`)
      form.reportValidity()
      return
    }

    const emailjsConfig = {
      VITE_EMAILJS_SERVICE_ID: import.meta.env.VITE_EMAILJS_SERVICE_ID?.trim(),
      VITE_EMAILJS_TEMPLATE_ID: import.meta.env.VITE_EMAILJS_TEMPLATE_ID?.trim(),
      VITE_EMAILJS_PUBLIC_KEY: import.meta.env.VITE_EMAILJS_PUBLIC_KEY?.trim(),
    }
    const missingConfig = Object.entries(emailjsConfig)
      .filter(([, value]) => !value)
      .map(([key]) => key)

    if (missingConfig.length) {
      console.error('[EmailJS] Missing Vite environment variables:', missingConfig)
      setStatusType('error')
      setStatus(FAILURE_MESSAGE)
      return
    }

    sendingRef.current = true
    setSending(true)

    try {
      await emailjs.send(
        emailjsConfig.VITE_EMAILJS_SERVICE_ID,
        emailjsConfig.VITE_EMAILJS_TEMPLATE_ID,
        {
          from_name: name,
          from_email: email,
          reply_to: email,
          subject,
          message,
        },
        { publicKey: emailjsConfig.VITE_EMAILJS_PUBLIC_KEY }
      )
      setStatusType('success')
      setStatus(SUCCESS_MESSAGE)
      form.reset()
    } catch (error) {
      console.error('[EmailJS] Full error:', error)
      console.error('[EmailJS] Status:', error?.status)
      console.error('[EmailJS] Text:', error?.text)
      setStatusType('error')
      setStatus(FAILURE_MESSAGE)
    } finally {
      sendingRef.current = false
      setSending(false)
    }
  }

  return (
    <form className="contact-form" onSubmit={handleSubmit} aria-busy={sending}>
      <div className="form-heading">
        <div>
          <span className="form-index">CLIENT-SIDE VALIDATION</span>
          <h3>Leave a note</h3>
        </div>
      </div>
      <p className="form-disclaimer">
        Messages are delivered securely through EmailJS. Your email address is not published or shared.
      </p>

      <div className="form-grid">
        <label className="form-field">
          <span>
            Name <span aria-hidden="true">*</span>
          </span>
          <input name="name" type="text" autoComplete="name" placeholder="Your name" required />
        </label>

        <label className="form-field">
          <span>
            Email <span aria-hidden="true">*</span>
          </span>
          <input name="email" type="email" autoComplete="email" placeholder="you@example.com" required />
        </label>

        <label className="form-field form-field--wide">
          <span>
            Subject <span aria-hidden="true">*</span>
          </span>
          <input name="subject" type="text" placeholder="Project, collaboration, or question" required />
        </label>

        <label className="form-field form-field--wide">
          <span>
            Message <span aria-hidden="true">*</span>
          </span>
          <textarea name="message" rows="4" placeholder="Write your message..." required />
        </label>
      </div>

      <div className="form-bottom">
        <p className="required-note">
          <span aria-hidden="true">*</span> Required fields
        </p>
        <button className="button button--primary" type="submit" disabled={sending}>
          <span>{sending ? 'Sending…' : 'Send message'}</span>
          <ArrowIcon diagonal />
        </button>
      </div>

      <div className="form-status" role="status" aria-live="polite">
        {status && (
          <>
            <p className={`form-status-message form-status-message--${statusType}`}>{status}</p>
          </>
        )}
      </div>
    </form>
  )
}
