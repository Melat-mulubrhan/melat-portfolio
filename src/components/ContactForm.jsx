import { useState } from 'react'
import emailjs from '@emailjs/browser'
import { identity } from '../data/portfolio.js'
import { ArrowIcon } from './Icons.jsx'

export default function ContactForm() {
  const [status, setStatus] = useState('')
  const [sending, setSending] = useState(false)
  const [statusType, setStatusType] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    const form = event.currentTarget
    if (!form.checkValidity()) {
      form.reportValidity()
      return
    }

    const data = new FormData(form)
    const name = String(data.get('name') || '').trim()
    const email = String(data.get('email') || '').trim()
    const subject = String(data.get('subject') || '').trim()
    const message = String(data.get('message') || '').trim()

    const serviceId = import.meta.env.VITE_EMAILJS_SERVICE_ID
    const templateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID
    const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY

    if (!serviceId || !templateId || !publicKey) {
      setStatusType('error')
      setStatus('Email delivery is not configured yet. Please email Melat directly at melhadiya10@gmail.com.')
      return
    }

    setSending(true)
    setStatus('')
    setStatusType('')

    try {
      await emailjs.send(
        serviceId,
        templateId,
        {
          from_name: name,
          from_email: email,
          reply_to: email,
          subject,
          message,
          to_email: identity.email,
        },
        { publicKey }
      )
      setStatusType('success')
      setStatus('Thanks! Your message was sent successfully.')
      form.reset()
    } catch (error) {
      setStatusType('error')
      setStatus('Sorry, your message could not be sent right now. Please try again or email melhadiya10@gmail.com directly.')
    } finally {
      setSending(false)
    }
  }

  return (
    <form className="contact-form" onSubmit={handleSubmit}>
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
