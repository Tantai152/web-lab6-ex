'use client';

import { useState, useId, useEffect, useRef } from 'react';
import { useAuth } from '../hooks/useAuth';
import { loginSchema, registerSchema } from '../schemas/auth.schema';

type Mode = 'login' | 'register';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AuthModal({ isOpen, onClose }: AuthModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [mode, setMode] = useState<Mode>('login');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const { login, register, error: authError, loading } = useAuth();

  const emailId = useId();
  const passwordId = useId();
  const confirmPasswordId = useId();

  // Open / close the native <dialog> imperatively
  useEffect(() => {
    const dialog = dialogRef.current;
    if (isOpen && dialog) {
      dialog.showModal();
    } else if (!isOpen && dialog) {
      dialog.close();
    }
  }, [isOpen]);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const form = e.currentTarget as HTMLFormElement;
    const formData = new FormData(form);
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;

    const result = loginSchema.safeParse({ email, password });
    if (!result.success) {
      setFormError(result.error.errors[0].message);
      return;
    }

    try {
      setSubmitting(true);
      await login(result.data.email, result.data.password);
      onClose();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Login failed';
      setFormError(message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const form = e.currentTarget as HTMLFormElement;
    const formData = new FormData(form);
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;
    const confirmPassword = formData.get('confirmPassword') as string;

    const result = registerSchema.safeParse({ email, password, confirmPassword });
    if (!result.success) {
      setFormError(result.error.errors[0].message);
      return;
    }

    try {
      setSubmitting(true);
      await register(result.data.email, result.data.password);
      onClose();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Registration failed';
      setFormError(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <dialog ref={dialogRef} className="auth-modal">
      <form className="auth-modal__content" onSubmit={
        mode === 'login' ? handleLoginSubmit : handleRegisterSubmit
      }>
        <span className="auth-modal__mark" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12h16" /><path d="m12 4 8 8-8 8" /></svg>
        </span>
        <h2>{mode === 'login' ? 'Welcome back' : 'Create your account'}</h2>
        <p className="auth-modal__subtitle">
          {mode === 'login' ? 'Sign in to post and follow the live feed.' : 'Join to post and follow the live feed.'}
        </p>

        {formError && <p className="auth-modal__error">{formError}</p>}
        {authError && <p className="auth-modal__error">{authError}</p>}

        <div className="auth-modal__field">
          <label htmlFor={emailId}>Email</label>
          <input id={emailId} name="email" type="email" required autoComplete="email" placeholder="you@example.com" />
        </div>

        <div className="auth-modal__field">
          <label htmlFor={passwordId}>Password</label>
          <input id={passwordId} name="password" type="password" required autoComplete="new-password" placeholder="Your password" />
        </div>

        {mode === 'register' && (
          <div className="auth-modal__field">
            <label htmlFor={confirmPasswordId}>Confirm Password</label>
            <input id={confirmPasswordId} name="confirmPassword" type="password" required autoComplete="new-password" placeholder="Repeat your password" />
          </div>
        )}

        <button type="submit" disabled={submitting || loading}>
          {mode === 'login' ? 'Sign In' : 'Create Account'}
        </button>

        <div className="auth-modal__divider" aria-hidden="true">or</div>

        <button type="button" className="auth-modal__switch" onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>
          {mode === 'login' ? "Don't have an account? Sign up" : 'Already have an account? Sign in'}
        </button>

        <button type="button" className="auth-modal__close" onClick={onClose}>
          Close
        </button>
      </form>
    </dialog>
  );
}
