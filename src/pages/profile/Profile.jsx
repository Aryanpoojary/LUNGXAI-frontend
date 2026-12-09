import { zodResolver } from '@hookform/resolvers/zod';
import { Camera } from 'lucide-react';
import { useRef } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { ChangePasswordForm } from '@/components/common/ChangePasswordForm';
import { Header } from '@/components/layout/Header';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/Card';
import { Field, Input } from '@/components/ui/Input';
import { useAuth } from '@/hooks/useAuth';
import { authApi } from '@/services/auth.api';
import { profileSchema } from '@/utils/validators';
export default function Profile() {
  const { user, updateUser } = useAuth();
  const fileRef = useRef(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting, isDirty },
    reset,
  } = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user?.name ?? '',
      email: user?.email ?? '',
      phone: user?.phone ?? '',
      institution: user?.institution ?? '',
      licenseNo: user?.licenseNo ?? '',
      specialty: user?.specialty ?? '',
      experienceYears: user?.experienceYears ?? '',
      bio: user?.bio ?? '',
    },
  });
  if (!user) return null;
  const onSubmit = async (values) => {
    await authApi.updateProfile(values);
    updateUser(values);
    reset(values);
    toast.success('Profile updated');
  };
  const onAvatar = (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      const avatarUrl = reader.result;
      const updated = await authApi.updateProfile({ avatarUrl });
      updateUser(updated);
      toast.success('Photo updated');
    };
    reader.readAsDataURL(file);
  };
  return (
    <div data-testid="profile-page">
      <Header
        title="Profile"
        description="Your personal details appear on reports you sign off."
        breadcrumbs={[{ label: 'Dashboard', to: '/' }, { label: 'Profile' }]}
      />
      <div className="grid gap-6 xl:grid-cols-12">
        <Card className="xl:col-span-4">
          <CardContent className="flex flex-col items-center py-10 text-center">
            <div className="relative">
              <Avatar name={user.name} src={user.avatarUrl} size="xl" className="ring-4" />
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="absolute bottom-0 right-0 grid size-9 place-items-center rounded-full border-2 border-card-solid bg-primary text-white shadow-md transition-transform hover:scale-105"
                aria-label="Change profile photo"
                data-testid="profile-change-avatar-button"
              >
                <Camera className="size-4" />
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="sr-only"
                tabIndex={-1}
                onChange={(e) => onAvatar(e.target.files?.[0])}
                data-testid="profile-avatar-input"
              />
            </div>
            <p className="mt-5 text-xl font-bold" data-testid="profile-name">
              {user.name}
            </p>
            <p className="mt-1 text-sm text-muted-foreground" data-testid="profile-email">
              {user.email}
            </p>
            <Badge tone="primary" className="mt-3" data-testid="profile-role">
              {user.role}
            </Badge>
            {(user.specialty || user.experienceYears || user.bio) && (
              <div className="mt-6 w-full space-y-2 border-t border-border pt-5 text-left text-xs">
                {user.specialty && (
                  <p className="font-semibold text-foreground">{user.specialty}</p>
                )}
                {user.experienceYears && (
                  <p className="text-muted-foreground">Experience: {user.experienceYears}</p>
                )}
                {user.bio && (
                  <p className="leading-relaxed text-muted-foreground">{user.bio}</p>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        <div className="space-y-6 xl:col-span-8">
          <Card>
            <form onSubmit={handleSubmit(onSubmit)} noValidate data-testid="profile-form">
              <CardHeader title="Personal details" />
              <CardContent className="grid gap-5 sm:grid-cols-2">
                <Field label="Full name" htmlFor="name" error={errors.name?.message}>
                  <Input id="name" aria-invalid={!!errors.name} {...register('name')} data-testid="profile-name-input" />
                </Field>
                <Field label="Email" htmlFor="email" error={errors.email?.message}>
                  <Input id="email" type="email" aria-invalid={!!errors.email} {...register('email')} data-testid="profile-email-input" />
                </Field>
                <Field label="Phone" htmlFor="phone">
                  <Input id="phone" type="tel" {...register('phone')} data-testid="profile-phone-input" />
                </Field>
                <Field label="Role" htmlFor="role" hint="Managed by your administrator">
                  <Input id="role" value={user.role} disabled readOnly />
                </Field>
                <Field label="Institution" htmlFor="institution" error={errors.institution?.message}>
                  <Input id="institution" {...register('institution')} data-testid="profile-institution-input" />
                </Field>
                <Field label="License number" htmlFor="licenseNo">
                  <Input id="licenseNo" className="font-mono" {...register('licenseNo')} data-testid="profile-license-input" />
                </Field>
                <Field label="Specialty" htmlFor="specialty">
                  <Input id="specialty" placeholder="e.g. Thoracic Radiology" {...register('specialty')} data-testid="profile-specialty-input" />
                </Field>
                <Field label="Experience" htmlFor="experienceYears">
                  <Input id="experienceYears" placeholder="e.g. 5 years" {...register('experienceYears')} data-testid="profile-experience-input" />
                </Field>
                <Field label="Professional details & reviews" htmlFor="bio" className="sm:col-span-2">
                  <textarea
                    id="bio"
                    rows={3}
                    placeholder="Clinical background, peer reviews, certifications..."
                    className="w-full rounded-xl border border-border bg-card-solid px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/15"
                    {...register('bio')}
                    data-testid="profile-bio-input"
                  />
                </Field>
              </CardContent>
              <CardFooter className="justify-end">
                <Button type="button" variant="secondary" disabled={!isDirty} onClick={() => reset()} data-testid="profile-reset-button">
                  Discard
                </Button>
                <Button type="submit" loading={isSubmitting} disabled={!isDirty} data-testid="profile-save-button">
                  Save changes
                </Button>
              </CardFooter>
            </form>
          </Card>
          <Card>
            <CardHeader title="Change password" description="You’ll stay signed in on this device." />
            <CardContent>
              <ChangePasswordForm />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
