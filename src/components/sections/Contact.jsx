import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, m } from 'motion/react';
import { Section } from '../common/Section';
import { LocalTime } from '../common/LocalTime';
import { SocialIcons } from '../common/SocialIcons';
import { Magnetic } from '../common/Magnetic';
import { Roll } from '../common/Roll';
import { ScrollSlide } from '../common/ScrollSlide';
import { profile } from '../../data/profile';
import { sendContactEmail } from '../../services/email.service';
import { EASE } from '../../lib/motion';

const EMPTY_FORM = { name: '', email: '', message: '', company_website: '' };
const MESSAGE_LIMIT = 2000;

const swap = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -10 },
  transition: { duration: 0.35, ease: EASE },
};

const CopyEmail = () => {
  const [copied, setCopied] = useState(false);
  const timer = useRef(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${profile.email}`;
    }
  };

  return (
    <>
      <Magnetic>
        <button type="button" onClick={copy} className="btn btn-secondary min-w-[8.75rem]">
          <AnimatePresence mode="wait" initial={false}>
            <m.span key={copied ? 'copied' : 'idle'} {...swap} transition={{ duration: 0.18, ease: EASE }}>
              {copied ? 'Copied' : 'Copy email'}
            </m.span>
          </AnimatePresence>
        </button>
      </Magnetic>
      <span aria-live="polite" className="sr-only">
        {copied ? 'Email address copied' : ''}
      </span>
    </>
  );
};

// Underline field with a floating label (styles in index.css: .field-*).
const Field = ({ id, label, as = 'input', error, inputRef, footer, ...props }) => {
  const Tag = as;
  return (
    <div>
      <div className="relative">
        <Tag
          ref={inputRef}
          id={id}
          placeholder=" "
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className="field-input"
          {...props}
        />
        <label htmlFor={id} className="field-label">
          {label}
        </label>
        <span aria-hidden="true" className="field-line" />
      </div>
      <div className="flex items-start justify-between gap-4">
        <div className={`reveal-rows flex-1 ${error ? 'is-open' : ''}`}>
          <p id={`${id}-error`} className="pt-2 text-sm text-accent">
            {error}
          </p>
        </div>
        {footer}
      </div>
    </div>
  );
};

const Spinner = () => (
  <span
    aria-hidden="true"
    className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-paper/30 border-t-paper"
  />
);

export const Contact = () => {
  // company_website is a honeypot: real visitors never see or fill it.
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [status, setStatus] = useState('idle'); // idle | submitting | success | error
  const [cooldown, setCooldown] = useState(false);

  const nameRef = useRef(null);
  const emailRef = useRef(null);
  const messageRef = useRef(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const errors = {};
    const name = formData.name.trim();
    const email = formData.email.trim();
    const message = formData.message.trim();

    if (!name) errors.name = 'Please enter your name.';
    else if (name.length > 80) errors.name = 'Name must be under 80 characters.';

    if (!email) errors.email = 'Please enter your email address.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = 'Please enter a valid email address.';
    else if (email.length > 120) errors.email = 'Email address is too long.';

    if (!message) errors.message = 'Please enter a message.';
    else if (message.length < 10) errors.message = 'Your message is a bit short. Please write at least 10 characters.';
    else if (message.length > MESSAGE_LIMIT) errors.message = `Message must be under ${MESSAGE_LIMIT} characters.`;

    setFieldErrors(errors);

    if (errors.name) nameRef.current?.focus();
    else if (errors.email) emailRef.current?.focus();
    else if (errors.message) messageRef.current?.focus();

    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (status === 'submitting' || cooldown) return;

    if (formData.company_website) {
      setStatus('success');
      setFormData(EMPTY_FORM);
      return;
    }

    if (!validate()) return;

    setStatus('submitting');

    try {
      await sendContactEmail({
        name: formData.name.trim(),
        email: formData.email.trim(),
        message: formData.message.trim(),
      });

      setStatus('success');
      setFormData(EMPTY_FORM);
      setFieldErrors({});
      setCooldown(true);
      setTimeout(() => setCooldown(false), 15000);
    } catch {
      // Keep what the visitor typed so they can retry or copy it.
      setStatus('error');
    }
  };

  const submitting = status === 'submitting';
  const nearLimit = formData.message.length > MESSAGE_LIMIT * 0.9;

  return (
    <Section id="contact" title="Contact" ghost="Say hi">
      <div className="grid gap-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-12">
        <ScrollSlide from={{ x: -220, y: 40, rotate: -4 }}>
          <p className="text-[17px] leading-relaxed text-ink-soft">
            The quickest way to reach me is email. The form goes to the same inbox.
          </p>
          <a
            className="link mt-6 inline-block font-serif text-[clamp(1.35rem,1.9vw,1.75rem)] leading-tight text-ink [overflow-wrap:anywhere]"
            href={`mailto:${profile.email}`}
          >
            {profile.email}
          </a>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <CopyEmail />
            <SocialIcons magnetic />
          </div>
          <p className="mt-8 text-[15px] text-ink-muted">
            Based in Ahmedabad, India. It&apos;s <LocalTime className="text-ink" /> here right now.
          </p>
        </ScrollSlide>

        <ScrollSlide
          from={{ x: 240, y: 90, rotate: 5 }}
          className="rounded-2xl border border-line bg-card p-6 surface shadow-[var(--card-shadow)] sm:p-9"
        >
          <div aria-live="polite" className="sr-only">
            {status === 'submitting' && 'Sending message.'}
            {status === 'success' && 'Message sent.'}
            {status === 'error' && 'The message could not be sent.'}
          </div>

          <AnimatePresence mode="wait" initial={false}>
            {status === 'success' ? (
              <m.div key="success" {...swap} className="py-6 text-center sm:py-10">
                <m.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 18, delay: 0.1 }}
                  className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-ink"
                >
                  <svg viewBox="0 0 24 24" className="h-6 w-6 text-paper" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <m.path
                      d="M5 12.5l4.5 4.5L19 7.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 0.5, ease: EASE, delay: 0.3 }}
                    />
                  </svg>
                </m.span>
                <p className="mt-5 font-serif text-2xl text-ink">Thanks, your message is on its way.</p>
                <p className="mt-2 text-ink-soft">I&apos;ll reply to the email address you gave.</p>
                <button type="button" onClick={() => setStatus('idle')} className="btn btn-secondary mt-7">
                  <Roll text="Send another message" />
                </button>
              </m.div>
            ) : (
              <m.form key="form" {...swap} onSubmit={handleSubmit} noValidate>
                <div className="flex items-baseline justify-between gap-4">
                  <h3 className="font-serif text-2xl font-semibold text-ink">Send a message</h3>
                  <span className="text-sm text-ink-muted">All fields required</span>
                </div>

                <div className={`reveal-rows ${status === 'error' ? 'is-open' : ''}`}>
                  <div>
                    <div className="mt-5 rounded-lg border border-accent/30 bg-accent/5 p-4 text-[15px] text-ink">
                      <p>
                        Sorry, the message didn&apos;t go through. Please try again, or email me directly at{' '}
                        <a className="link" href={`mailto:${profile.email}`}>
                          {profile.email}
                        </a>
                        .
                      </p>
                      <button
                        type="button"
                        onClick={() => setStatus('idle')}
                        className="mt-3 cursor-pointer text-sm font-medium text-accent underline underline-offset-3"
                      >
                        Dismiss
                      </button>
                    </div>
                  </div>
                </div>

                <div hidden aria-hidden="true">
                  <label htmlFor="company_website">Leave this empty</label>
                  <input
                    id="company_website"
                    name="company_website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={formData.company_website}
                    onChange={handleChange}
                  />
                </div>

                <div className="mt-4 grid gap-x-8 gap-y-3 sm:grid-cols-2">
                  <Field
                    id="contact-name"
                    name="name"
                    label="Your name"
                    autoComplete="name"
                    required
                    inputRef={nameRef}
                    value={formData.name}
                    onChange={handleChange}
                    error={fieldErrors.name}
                  />
                  <Field
                    id="contact-email"
                    name="email"
                    type="email"
                    label="Your email"
                    autoComplete="email"
                    inputMode="email"
                    required
                    inputRef={emailRef}
                    value={formData.email}
                    onChange={handleChange}
                    error={fieldErrors.email}
                  />
                </div>

                <div className="mt-3">
                  <Field
                    as="textarea"
                    id="contact-message"
                    name="message"
                    label="What would you like to talk about?"
                    rows={4}
                    required
                    inputRef={messageRef}
                    value={formData.message}
                    onChange={handleChange}
                    error={fieldErrors.message}
                    footer={
                      <span
                        aria-hidden="true"
                        className={`shrink-0 pt-2 font-mono text-xs tabular-nums transition-colors ${
                          nearLimit ? 'text-accent' : 'text-ink-muted'
                        }`}
                      >
                        {formData.message.length} / {MESSAGE_LIMIT}
                      </span>
                    }
                  />
                </div>

                <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
                  <p className="text-sm text-ink-muted">Goes straight to my inbox.</p>
                  <Magnetic>
                    <button
                      type="submit"
                      disabled={submitting || cooldown}
                      className="btn btn-primary min-w-[10rem] px-6 py-3 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {submitting && <Spinner />}
                      <Roll text={submitting ? 'Sending' : cooldown ? 'Sent' : 'Send message'} />
                    </button>
                  </Magnetic>
                </div>
              </m.form>
            )}
          </AnimatePresence>
        </ScrollSlide>
      </div>
    </Section>
  );
};
