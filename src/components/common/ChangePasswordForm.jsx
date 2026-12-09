import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Field, Input } from '@/components/ui/Input';
import { authApi } from '@/services/auth.api';
import { changePasswordSchema } from '@/utils/validators';
export function ChangePasswordForm() {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' },
  });
  const onSubmit = async ({ currentPassword, newPassword }) => {
    await authApi.changePassword({ currentPassword, newPassword });
    reset();
    toast.success('Password updated', { description: 'Use your new password next time you sign in.' });
  };
  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid max-w-xl gap-4" data-testid="change-password-form">
      <Field label="Current password" htmlFor="currentPassword" error={errors.currentPassword?.message}>
        <Input
          id="currentPassword"
          type="password"
          autoComplete="current-password"
          aria-invalid={!!errors.currentPassword}
          {...register('currentPassword')}
          data-testid="current-password-input"
        />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="New password" htmlFor="newPassword" error={errors.newPassword?.message} hint="At least 8 characters">
          <Input
            id="newPassword"
            type="password"
            autoComplete="new-password"
            aria-invalid={!!errors.newPassword}
            {...register('newPassword')}
            data-testid="new-password-input"
          />
        </Field>
        <Field label="Confirm new password" htmlFor="confirmPassword" error={errors.confirmPassword?.message}>
          <Input
            id="confirmPassword"
            type="password"
            autoComplete="new-password"
            aria-invalid={!!errors.confirmPassword}
            {...register('confirmPassword')}
            data-testid="confirm-password-input"
          />
        </Field>
      </div>
      <div>
        <Button type="submit" loading={isSubmitting} data-testid="change-password-submit">
          Update password
        </Button>
      </div>
    </form>
  );
}
