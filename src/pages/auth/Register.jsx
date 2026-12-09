import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { AuthLayout } from '@/components/layout/AuthLayout';
import { Button } from '@/components/ui/Button';
import { Field, Input } from '@/components/ui/Input';
import { SimpleSelect } from '@/components/ui/Select';
import { useAuth } from '@/hooks/useAuth';
import { registerSchema } from '@/utils/validators';
const ROLES = ['Radiologist', 'Pulmonologist', 'Clinician', 'Administrator'].map((r) => ({ label: r, value: r }));
export default function Register() {
  const { register: signUp } = useAuth();
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: '', email: '', institution: '', role: 'Radiologist', password: '', confirmPassword: '', terms: false },
  });
  const onSubmit = async ({ name, email, password, role, institution }) => {
    await signUp({ name, email, password, role, institution });
    toast.success('Account created', { description: 'Welcome to LungXAI.' });
    navigate('/', { replace: true });
  };
  return (
    <AuthLayout
      title="Create your account"
      description="Set up a workspace for your radiology team in under a minute."
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-primary hover:underline" data-testid="register-login-link">
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4" data-testid="register-form">
        <Field label="Full name" htmlFor="name" error={errors.name?.message}>
          <Input
            id="name"
            autoComplete="name"
            placeholder="Dr. Jane Doe"
            aria-invalid={!!errors.name}
            {...register('name')}
            data-testid="register-name-input"
          />
        </Field>
        <Field label="Work email" htmlFor="email" error={errors.email?.message}>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            aria-invalid={!!errors.email}
            {...register('email')}
            data-testid="register-email-input"
          />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Institution" htmlFor="institution" error={errors.institution?.message}>
            <Input
              id="institution"
              aria-invalid={!!errors.institution}
              {...register('institution')}
              data-testid="register-institution-input"
            />
          </Field>
          <Field label="Role" htmlFor="role">
            <Controller
              control={control}
              name="role"
              render={({ field }) => (
                <SimpleSelect
                  id="role"
                  value={field.value}
                  onValueChange={field.onChange}
                  options={ROLES}
                  data-testid="register-role-select"
                />
              )}
            />
          </Field>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Password" htmlFor="password" error={errors.password?.message}>
            <Input
              id="password"
              type="password"
              autoComplete="new-password"
              aria-invalid={!!errors.password}
              {...register('password')}
              data-testid="register-password-input"
            />
          </Field>
          <Field label="Confirm" htmlFor="confirmPassword" error={errors.confirmPassword?.message}>
            <Input
              id="confirmPassword"
              type="password"
              autoComplete="new-password"
              aria-invalid={!!errors.confirmPassword}
              {...register('confirmPassword')}
              data-testid="register-confirm-input"
            />
          </Field>
        </div>
        <div>
          <label className="flex items-start gap-2.5 text-sm text-muted-foreground">
            <input
              type="checkbox"
              className="mt-0.5 size-4 accent-[var(--primary)]"
              {...register('terms')}
              data-testid="register-terms-checkbox"
            />
            I agree to the Terms of Service and acknowledge LungXAI is a decision-support tool.
          </label>
          {errors.terms && (
            <p role="alert" className="mt-1.5 text-xs font-medium text-danger">
              {errors.terms.message}
            </p>
          )}
        </div>
        <Button type="submit" size="lg" className="w-full" loading={isSubmitting} data-testid="register-submit-button">
          Create account
        </Button>
      </form>
    </AuthLayout>
  );
}
