'use client';

import { useState } from 'react';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import ForgotPasswordModal from '@/components/auth/ForgotPasswordModal';
import MasjidGuideLogo from '@/components/brand/MasjidGuideLogo';
import { useAuth } from '@/contexts/AuthContext';
import { ApiError } from '@/lib/api/client';
import { fieldError, masjidChoicesOf, withRequestRef } from '@/lib/api/errors';
import type { LoginFormData, LoginFormErrors } from '@/types';
import type { MasjidRef } from '@/types/api';

export default function LoginPage() {
  const { login } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [isForgotPasswordOpen, setIsForgotPasswordOpen] = useState(false);
  const [formData, setFormData] = useState<LoginFormData>({
    email: '',
    password: '',
  });
  const [errors, setErrors] = useState<LoginFormErrors>({});
  // Set when the admin belongs to several masjids: they pick one to manage.
  const [masjidChoices, setMasjidChoices] = useState<MasjidRef[] | null>(null);

  const validateForm = (): boolean => {
    const newErrors: LoginFormErrors = {};

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Invalid email format';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const signIn = async (masjidId?: string) => {
    setIsLoading(true);
    setErrors({});

    try {
      await login(formData.email, formData.password, masjidId);
      // Redirect is handled by AuthContext
    } catch (error) {
      const choices = masjidChoicesOf(error);
      if (choices && choices.length > 0) {
        setMasjidChoices(choices);
      } else if (error instanceof ApiError) {
        if (error.code === 'VALIDATION_ERROR' && error.details) {
          // Map field-level errors from backend
          setErrors({
            email: fieldError(error, 'email'),
            password: fieldError(error, 'password'),
          });
        } else {
          // General errors (invalid credentials, account locked, etc.)
          setErrors({ general: withRequestRef(error.message, error) });
        }
      } else {
        setErrors({ general: 'An error occurred. Please try again.' });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    await signIn();
  };

  const handleInputChange = (field: keyof LoginFormData) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({ ...prev, [field]: e.target.value }));
    setMasjidChoices(null);
    // Clear error when user starts typing
    if (errors[field] || errors.general) {
      setErrors((prev) => ({ ...prev, [field]: undefined, general: undefined }));
    }
  };

  return (
    <div className="min-h-screen bg-white flex flex-col">
      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center px-4">
        <div className="w-full max-w-[448px]">
          {/* Login Form Container */}
          <div className="p-6">
            {/* Platform brand: sign-in is where Masjid Guide itself speaks */}
            <div className="mb-8">
              <MasjidGuideLogo height={36} priority />
            </div>

            {/* Greeting */}
            <div className="mb-8">
              <p className="font-inter text-[16px] text-[var(--brand)] mb-1">
                السَّلَامُ عَلَيْكُمْ
              </p>
              <h1 className="font-inter font-semibold text-[36px] text-[var(--grey-800)]">
                Welcome Back 👋
              </h1>
            </div>

            {/* General Error */}
            {errors.general && (
              <div className="mb-5 p-4 rounded-[12px] bg-red-50 border border-red-200">
                <p className="font-inter text-[14px] text-[var(--error)]">
                  {errors.general}
                </p>
              </div>
            )}

            {masjidChoices ? (
              <MasjidChoice
                masjids={masjidChoices}
                isLoading={isLoading}
                onChoose={(id) => signIn(id)}
                onBack={() => setMasjidChoices(null)}
              />
            ) : (
            <form onSubmit={handleSubmit} className="flex flex-col gap-5">
              {/* Email Field */}
              <Input
                label="Email"
                placeholder="admin@masjid-app.com"
                type="email"
                value={formData.email}
                onChange={handleInputChange('email')}
                error={errors.email}
                autoComplete="email"
              />

              {/* Password Field */}
              <Input
                label="Password"
                placeholder="*********"
                type="password"
                value={formData.password}
                onChange={handleInputChange('password')}
                error={errors.password}
                showPasswordToggle
                autoComplete="current-password"
              />

              {/* Login Button */}
              <Button
                type="submit"
                variant="primary"
                size="md"
                fullWidth
                isLoading={isLoading}
                className="mt-4"
              >
                Log In
              </Button>

              {/* Forgot Password Link */}
              <button
                type="button"
                className="font-inter font-medium text-[16px] text-[var(--grey-800)] text-center hover:underline"
                onClick={() => setIsForgotPasswordOpen(true)}
              >
                Forget Password?
              </button>
            </form>
            )}
          </div>
        </div>
      </main>

      {/* Forgot Password Modal */}
      {/* Mounted only while open, so it starts from the email typed above */}
      {isForgotPasswordOpen && (
        <ForgotPasswordModal
          isOpen
          initialEmail={formData.email}
          onClose={() => setIsForgotPasswordOpen(false)}
        />
      )}

      {/* Footer */}
      <footer className="px-[136px] py-[42px] flex justify-between items-center">
        <span className="font-inter font-medium text-[12px] text-[var(--neutral-600)]">
          © {new Date().getFullYear()} Masjid Guide. ALL RIGHTS RESERVED
        </span>
        <span className="font-inter font-medium text-[12px] text-[var(--neutral-600)]">
          Terms Of Use. Privacy Policy
        </span>
      </footer>
    </div>
  );
}

interface MasjidChoiceProps {
  masjids: MasjidRef[];
  isLoading: boolean;
  onChoose: (masjidId: string) => void;
  onBack: () => void;
}

function MasjidChoice({ masjids, isLoading, onChoose, onBack }: MasjidChoiceProps) {
  return (
    <div className="flex flex-col gap-4">
      <p className="font-inter text-[16px] text-[var(--grey-800)]">
        Your account manages more than one masjid. Which one do you want to open?
      </p>
      <ul className="flex flex-col gap-3">
        {masjids.map((masjid) => (
          <li key={masjid.id}>
            <button
              type="button"
              disabled={isLoading}
              onClick={() => onChoose(masjid.id)}
              className="w-full text-left px-5 py-4 rounded-[12px] border border-[var(--border-01)] hover:border-[var(--brand)] transition-colors disabled:opacity-60"
            >
              <span className="block font-inter font-semibold text-[16px] text-[var(--grey-800)]">
                {masjid.name}
              </span>
              <span className="block font-inter text-[14px] text-[var(--neutral-600)]">
                {masjid.slug}.masjidguide.com
              </span>
            </button>
          </li>
        ))}
      </ul>
      <button
        type="button"
        onClick={onBack}
        className="font-inter font-medium text-[16px] text-[var(--grey-800)] text-center hover:underline"
      >
        Use a different account
      </button>
    </div>
  );
}
