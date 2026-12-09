import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { AuthLayout } from '@/components/layout/AuthLayout';
import { Button } from '@/components/ui/Button';
import { Field, Input } from '@/components/ui/Input';
import { useAuth } from '@/hooks/useAuth';
import { loginSchema } from '@/utils/validators';
export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [show, setShow] = useState(false);
  const [authError, setAuthError] = useState(null);
  const from = location.state?.from ?? '/';
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '', remember: true },
  });
  const onSubmit = async (values) => {
    setAuthError(null);
    try {
      await login(values);
      toast.success('Welcome back', { description: 'Signed in to LungXAI.' });
      navigate(from, { replace: true });
    } catch (err) {
      const status = err?.response?.status;
      const detail = err?.response?.data?.detail;
      if (status === 401) {
        setAuthError('No account found with those credentials, or incorrect password.');
      } else {
        setAuthError(typeof detail === 'string' ? detail : 'Unable to sign in. Please try again.');
      }
    }
  };
  return (
    <AuthLayout
      title="Sign in"
      description="Access your radiology workspace and AI-assisted reports."
      footer={
        <>
          New to LungXAI?{' '}
          <Link to="/register" className="font-semibold text-primary hover:underline" data-testid="login-register-link">
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5" data-testid="login-form">
        <Field label="Work email" htmlFor="email" error={errors.email?.message}>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            icon={<Mail />}
            aria-invalid={!!errors.email}
            {...register('email')}
            data-testid="login-email-input"
          />
        </Field>
        <Field
          label="Password"
          htmlFor="password"
          error={errors.password?.message}
          action={
            <Link to="/forgot-password" className="text-xs font-semibold text-primary hover:underline" data-testid="login-forgot-link">
              Forgot password?
            </Link>
          }
        >
          <div className="relative">
            <Input
              id="password"
              type={show ? 'text' : 'password'}
              autoComplete="current-password"
              icon={<Lock />}
              className="pr-10"
              placeholder="Enter your password"
              aria-invalid={!!errors.password}
              {...register('password')}
              data-testid="login-password-input"
            />
            <button
              type="button"
              onClick={() => setShow((s) => !s)}
              className="absolute right-2 top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded-md text-muted-foreground hover:text-foreground"
              aria-label={show ? 'Hide password' : 'Show password'}
              data-testid="login-toggle-password"
            >
              {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
        </Field>
        <label className="flex items-center gap-2.5 text-sm text-muted-foreground">
          <input
            type="checkbox"
            className="size-4 rounded border-border accent-[var(--primary)]"
            {...register('remember')}
            data-testid="login-remember-checkbox"
          />
          Keep me signed in on this device
        </label>
        {authError && (
          <div role="alert" className="rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger" data-testid="login-error">
            <p>{authError}</p>
            <Link to="/register" className="mt-1 inline-block font-semibold underline underline-offset-4 hover:opacity-80">
              Continue to register →
            </Link>
          </div>
        )}
        <Button type="submit" size="lg" className="w-full" loading={isSubmitting} data-testid="login-submit-button">
          Sign in
        </Button>
      </form>
    </AuthLayout>
  );
}
