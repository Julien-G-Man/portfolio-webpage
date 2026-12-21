'use client';

import { useState } from 'react';
import { AlertCircle, ArrowRight, Check, CheckCircle, Copy } from 'lucide-react';

const EMAIL = 'juliengmanana@gmail.com';
const ROLES = ['AI/ML engineering internships', 'LLM & agent engineering', 'backend engineering'];

export default function Contact() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });

  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [copied, setCopied] = useState(false);
  const fieldClassName = 'mt-2 w-full border-0 border-b border-white/20 bg-transparent px-0 py-3 text-lg text-white placeholder:text-white/30 transition-colors focus:border-white focus:outline-none focus:ring-0';

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${EMAIL}`;
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('loading');
    setErrorMessage('');

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Failed to send message');
      }

      setStatus('success');
      setFormData({
        name: '',
        email: '',
        subject: '',
        message: ''
      });

      // Reset success message after 5 seconds
      setTimeout(() => setStatus('idle'), 5000);
    } catch (error) {
      setStatus('error');
      setErrorMessage(error instanceof Error ? error.message : 'An error occurred');
    }
  };

  return (
    <section id="contact" data-nav-dark className="relative bg-[#1a1a1a] pb-24 pt-40 lg:pb-32 lg:pt-64">
      {/* Blends in from the light section above and out into the footer, inside the padding */}
      <div data-nav-light className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-background to-transparent lg:h-64" />
      <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-b from-transparent to-[#252525] lg:h-32" />
      <div className="relative mx-auto grid max-w-6xl gap-16 px-6 lg:grid-cols-[1fr_1fr] lg:gap-20 lg:px-12">
        {/* Left: the invitation */}
        <div className="flex flex-col">
          <h2 className="text-4xl font-bold leading-[1.05] tracking-[-0.02em] text-white sm:text-5xl lg:text-6xl">
            Have something worth <span className="text-accent">building</span>?
          </h2>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-white/60">
            I&apos;m looking for internships in AI/ML, agents, and backend engineering. Or just write if you want to talk
            retrieval, agents, or a problem you&apos;re stuck on.
          </p>

          <div className="mt-10">
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-white/40">Email</p>
            <div className="mt-2 flex flex-wrap items-center gap-3">
              <a
                href={`mailto:${EMAIL}`}
                className="break-all text-xl font-semibold text-white underline decoration-white/25 underline-offset-[6px] transition-colors hover:text-accent hover:decoration-accent sm:text-2xl"
              >
                {EMAIL}
              </a>
              <button
                type="button"
                onClick={copyEmail}
                aria-label="Copy email address"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/20 text-white/70 transition-colors hover:border-white hover:text-white"
              >
                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              </button>
              <span aria-live="polite" className="text-sm text-white/50">{copied ? 'Copied' : ''}</span>
            </div>
          </div>

          <div className="mt-10 lg:mt-auto lg:pt-10">
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-white/40">Open to</p>
            <p className="mt-2 text-base text-white/80">{ROLES.join(', ')}</p>
          </div>
        </div>

        {/* Right: the form */}
        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="grid gap-8 sm:grid-cols-2">
            <Field label="Name" htmlFor="name">
              <input type="text" id="name" name="name" value={formData.name} onChange={handleChange} required autoComplete="name" placeholder="Your name" className={fieldClassName} />
            </Field>
            <Field label="Email" htmlFor="email">
              <input type="email" id="email" name="email" value={formData.email} onChange={handleChange} required autoComplete="email" placeholder="you@example.com" className={fieldClassName} />
            </Field>
          </div>
          <Field label="Subject" htmlFor="subject">
            <input type="text" id="subject" name="subject" value={formData.subject} onChange={handleChange} required placeholder="What it's about" className={fieldClassName} />
          </Field>
          <Field label="Message" htmlFor="message">
            <textarea id="message" name="message" value={formData.message} onChange={handleChange} required rows={5} placeholder="Tell me a bit about it" className={`${fieldClassName} min-h-[120px] resize-y`} />
          </Field>

          {status === 'success' && (
            <p role="status" className="flex items-center gap-2 text-sm text-emerald-400">
              <CheckCircle className="h-4 w-4 flex-shrink-0" />
              Message sent. I&apos;ll get back to you soon.
            </p>
          )}
          {status === 'error' && (
            <p role="alert" className="flex items-center gap-2 text-sm text-red-400">
              <AlertCircle className="h-4 w-4 flex-shrink-0" />
              {errorMessage}
            </p>
          )}

          <button
            type="submit"
            disabled={status === 'loading'}
            className="group inline-flex w-full items-center justify-center gap-2 rounded-full bg-white px-7 py-3.5 font-semibold text-black transition-colors hover:bg-accent hover:text-white disabled:cursor-not-allowed disabled:bg-white/30 disabled:text-white/60 sm:w-auto"
          >
            {status === 'loading' ? 'Sending...' : 'Send message'}
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </button>
        </form>
      </div>
    </section>
  );
}

function Field({ label, htmlFor, children }: { label: string; htmlFor: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={htmlFor} className="block text-xs font-medium uppercase tracking-[0.18em] text-white/40">
        {label}
      </label>
      {children}
    </div>
  );
}
