import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, CheckCircle2, Mail } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { AuthLayout } from '@/components/layout/AuthLayout';
import { Button } from '@/components/ui/Button';
import { Field, Input } from '@/components/ui/Input';
import { authApi } from '@/services/auth.api';
import { forgotPasswordSchema } from '@/utils/validators';
export default function ForgotPassword() {
  const [sentTo, setSentTo] = useState(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(forgotPasswordSchema) });
  const onSubmit = async ({ email }) => {
    await authApi.forgotPassword(email);
    setSentTo(email);
  };
  return (
    <AuthLayout
      title={sentTo ? 'Check your inbox' : 'Reset your password'}
      description={
        sentTo ? 'We sent a secure reset link. It expires in 30 minutes.' : 'Enter your work email and we’ll send you a reset link.'
      }
      footer={
        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 font-semibold text-foreground hover:text-primary"
          data-testid="forgot-back-to-login"
        >
          <ArrowLeft className="size-4" /> Back to sign in
        </Link>
      }
    >
      {sentTo ? (
        <div className="rounded-2xl border border-border bg-card-solid p-6 text-center" data-testid="forgot-success">
          <CheckCircle2 className="mx-auto size-10 text-success" />
          <p className="mt-4 text-sm text-muted-foreground">A reset link was sent to</p>
          <p className="mt-1 font-semibold">{sentTo}</p>
          <Button variant="secondary" className="mt-6 w-full" onClick={() => setSentTo(null)} data-testid="forgot-resend-button">
            Use a different email
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5" data-testid="forgot-form">
          <Field label="Work email" htmlFor="email" error={errors.email?.message}>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              icon={<Mail />}
              aria-invalid={!!errors.email}
              {...register('email')}
              data-testid="forgot-email-input"
            />
          </Field>
          <Button type="submit" size="lg" className="w-full" loading={isSubmitting} data-testid="forgot-submit-button">
            Send reset link
          </Button>
        </form>
      )}
    </AuthLayout>
  );
}
