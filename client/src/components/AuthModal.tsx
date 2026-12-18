'use client';

import { useState, useId, useEffect, useRef } from 'react';
import { z } from 'zod';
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
        <h2>{mode === 'login' ? 'Sign In' : 'Create Account'}</h2>

        {formError && <p className="auth-modal__error">{formError}</p>}
        {authError && <p className="auth-modal__error">{authError}</p>}

        <label htmlFor={emailId}>Email</label>
        <input id={emailId} name="email" type="email" required autoComplete="email" />

        <label htmlFor={passwordId}>Password</label>
        <input id={passwordId} name="password" type="password" required autoComplete="new-password" />

        {mode === 'register' && (
          <>
            <label htmlFor={confirmPasswordId}>Confirm Password</label>
            <input id={confirmPasswordId} name="confirmPassword" type="password" required autoComplete="new-password" />
          </>
        )}

        <button type="submit" disabled={submitting || loading}>
          {mode === 'login' ? 'Sign In' : 'Create Account'}
        </button>

        <button type="button" onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>
          {mode === 'login' ? "Don't have an account?" : 'Already have an account?'}
        </button>

        <button type="button" className="auth-modal__close" onClick={onClose}>
          Close
        </button>
      </form>
    </dialog>
  );
}
