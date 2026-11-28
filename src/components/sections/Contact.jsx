import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, m } from 'motion/react';
import { Section } from '../common/Section';
import { LocalTime } from '../common/LocalTime';
import { SocialIcons } from '../common/SocialIcons';
import { profile } from '../../data/profile';
import { sendContactEmail } from '../../services/email.service';
import { EASE, revealFrom } from '../../lib/motion';
import { Magnetic } from '../common/Magnetic';
import { Roll } from '../common/Roll';

const EMPTY_FORM = { name: '', email: '', message: '', company_website: '' };

const fieldClass = (hasError) =>
  `mt-1.5 block w-full rounded-md border bg-white/70 px-3.5 py-2.5 text-[15px] text-ink transition-[border-color,background-color,box-shadow] duration-200 focus:bg-white focus:shadow-[0_0_0_4px_rgba(160,64,31,0.08)] focus-visible:outline-offset-1 ${
    hasError ? 'border-accent' : 'border-line-strong hover:border-ink-muted'
  }`;

const swap = {
  initial: { opacity: 0, y: 6 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -6 },
  transition: { duration: 0.25, ease: EASE },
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
    else if (message.length > 2000) errors.message = 'Message must be under 2000 characters.';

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

  const buttonLabel =
    status === 'submitting' ? 'Sending...' : cooldown ? 'Sent, wait a few seconds' : 'Send message';

  const fieldError = (id, message) => (
    <AnimatePresence initial={false}>
      {message && (
        <m.p
          id={id}
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.25, ease: EASE }}
          className="overflow-hidden pt-1.5 text-sm text-accent"
        >
          {message}
        </m.p>
      )}
    </AnimatePresence>
  );

  return (
    <Section id="contact" title="Contact">
      <div className="grid gap-14 lg:grid-cols-2 lg:gap-12">
        <m.div {...revealFrom('left', 0, 80)}>
          <p className="text-[17px] leading-relaxed text-ink-soft">
            The quickest way to reach me is email. The form goes to the same inbox.
          </p>
          <a
            className="link mt-6 inline-block font-serif text-[clamp(1.6rem,2.7vw,2.3rem)] leading-tight text-ink"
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
        </m.div>

        <m.div {...revealFrom('right', 0.1, 80)}>
          <div aria-live="polite" className="sr-only">
            {status === 'submitting' && 'Sending message.'}
            {status === 'success' && 'Message sent.'}
            {status === 'error' && 'The message could not be sent.'}
          </div>

          <AnimatePresence mode="wait" initial={false}>
            {status === 'success' ? (
              <m.div key="success" {...swap} className="rounded-md border border-line bg-white/60 p-6">
                <p className="font-medium text-ink">Thanks, your message is on its way.</p>
                <p className="mt-1 text-ink-soft">I&apos;ll reply to the email address you gave.</p>
                <button type="button" onClick={() => setStatus('idle')} className="btn btn-secondary mt-5">
                  Send another message
                </button>
              </m.div>
            ) : (
              <m.form key="form" {...swap} onSubmit={handleSubmit} noValidate className="space-y-5">
                <AnimatePresence initial={false}>
                  {status === 'error' && (
                    <m.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.3, ease: EASE }}
                      className="overflow-hidden"
                    >
                      <div className="rounded-md border border-accent/40 bg-accent/5 p-4 text-[15px] text-ink">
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
                    </m.div>
                  )}
                </AnimatePresence>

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

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="contact-name" className="text-[15px] font-medium text-ink">
                      Your name
                    </label>
                    <input
                      ref={nameRef}
                      id="contact-name"
                      name="name"
                      type="text"
                      autoComplete="name"
                      required
                      aria-invalid={!!fieldErrors.name}
                      aria-describedby={fieldErrors.name ? 'name-error' : undefined}
                      value={formData.name}
                      onChange={handleChange}
                      className={fieldClass(!!fieldErrors.name)}
                    />
                    {fieldError('name-error', fieldErrors.name)}
                  </div>

                  <div>
                    <label htmlFor="contact-email" className="text-[15px] font-medium text-ink">
                      Your email
                    </label>
                    <input
                      ref={emailRef}
                      id="contact-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      required
                      aria-invalid={!!fieldErrors.email}
                      aria-describedby={fieldErrors.email ? 'email-error' : undefined}
                      value={formData.email}
                      onChange={handleChange}
                      className={fieldClass(!!fieldErrors.email)}
                    />
                    {fieldError('email-error', fieldErrors.email)}
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-message" className="text-[15px] font-medium text-ink">
                    Message
                  </label>
                  <textarea
                    ref={messageRef}
                    id="contact-message"
                    name="message"
                    rows={5}
                    required
                    aria-invalid={!!fieldErrors.message}
                    aria-describedby={fieldErrors.message ? 'message-error' : undefined}
                    value={formData.message}
                    onChange={handleChange}
                    className={`${fieldClass(!!fieldErrors.message)} resize-y`}
                  />
                  {fieldError('message-error', fieldErrors.message)}
                </div>

                <button
                  type="submit"
                  disabled={status === 'submitting' || cooldown}
                  className="btn btn-primary disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Roll text={buttonLabel} />
                </button>
              </m.form>
            )}
          </AnimatePresence>
        </m.div>
      </div>
    </Section>
  );
};
