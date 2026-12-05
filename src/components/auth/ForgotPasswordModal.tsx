'use client';

import { useState } from 'react';
import Modal from '@/components/ui/Modal';
import ModalCloseButton from '@/components/ui/ModalCloseButton';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { forgotPasswordApi } from '@/lib/api/auth';
import { fieldError, messageOf, withRequestRef } from '@/lib/api/errors';

interface ForgotPasswordModalProps {
    isOpen: boolean;
    onClose: () => void;
    /** Pre-fills the email field, e.g. with what was typed on the login form. */
    initialEmail?: string;
}

export default function ForgotPasswordModal({ isOpen, onClose, initialEmail = '' }: ForgotPasswordModalProps) {
    const [email, setEmail] = useState(initialEmail);
    const [error, setError] = useState<string>();
    const [sentMessage, setSentMessage] = useState<string>();
    const [isLoading, setIsLoading] = useState(false);

    const close = () => {
        setError(undefined);
        setSentMessage(undefined);
        onClose();
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
            setError('Enter the email you sign in with');
            return;
        }
        setIsLoading(true);
        setError(undefined);
        try {
            const response = await forgotPasswordApi(email.trim());
            setSentMessage(response.data.message);
        } catch (err) {
            setError(fieldError(err, 'email') ?? withRequestRef(messageOf(err, 'Could not send the email. Please try again.'), err));
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Modal isOpen={isOpen} onClose={close} className="max-w-[480px] p-0">
            <div className="bg-white rounded-[24px] p-[32px] flex flex-col gap-[24px]">
                {/* Header */}
                <div className="flex justify-between items-start">
                    <h2 className="font-inter font-bold text-[24px] text-[var(--grey-800)] leading-normal">
                        Forget Your Password
                    </h2>
                    <ModalCloseButton onClick={close} />
                </div>

                {sentMessage ? (
                    <p className="font-inter font-normal text-[16px] text-[var(--grey-100)] leading-relaxed">
                        {sentMessage} The link works for one hour.
                    </p>
                ) : (
                    <form onSubmit={handleSubmit} className="flex flex-col gap-[24px]">
                        <p className="font-inter font-normal text-[16px] text-[var(--grey-100)] leading-relaxed">
                            Enter the email you sign in with and we will send you a link to choose a new password.
                        </p>
                        <Input
                            label="Email"
                            type="email"
                            placeholder="admin@masjid-app.com"
                            value={email}
                            onChange={(e) => {
                                setEmail(e.target.value);
                                setError(undefined);
                            }}
                            error={error}
                            autoComplete="email"
                        />
                        <Button type="submit" variant="primary" size="md" fullWidth isLoading={isLoading}>
                            Send Reset Link
                        </Button>
                    </form>
                )}

                {/* Back to Sign-In */}
                <button
                    type="button"
                    onClick={close}
                    className="w-full font-inter font-medium text-[16px] text-[var(--grey-800)] text-center hover:underline transition-colors"
                >
                    Back to Sign-In
                </button>
            </div>
        </Modal>
    );
}
