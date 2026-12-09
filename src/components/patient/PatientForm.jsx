import { useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/Card';
import { Field, Input, Textarea } from '@/components/ui/Input';
import { SimpleSelect } from '@/components/ui/Select';
import { Switch } from '@/components/ui/Switch';
import { BLOOD_GROUPS } from '@/utils/constants';
import { patientSchema } from '@/utils/validators';
const EMPTY = {
  firstName: '',
  lastName: '',
  gender: 'Female',
  age: 40,
  dateOfBirth: '',
  phone: '',
  email: '',
  bloodGroup: 'O+',
  address: '',
  smoker: false,
  conditions: '',
  referringPhysician: 'Dr. Sarah Chen',
  status: 'Active',
};
export function PatientForm({ defaultValues, onSubmit, submitLabel }) {
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(patientSchema),
    defaultValues: { ...EMPTY, ...defaultValues },
  });
  const dob = watch('dateOfBirth');
  useEffect(() => {
    if (!dob) return;
    const birth = new Date(dob);
    const now = new Date();
    const age = now.getFullYear() - birth.getFullYear() - (now < new Date(now.getFullYear(), birth.getMonth(), birth.getDate()) ? 1 : 0);
    if (age >= 0 && age <= 120) setValue('age', age, { shouldValidate: true });
  }, [dob, setValue]);
  return (
    <form onSubmit={handleSubmit((v) => onSubmit(v))} noValidate className="grid gap-6 xl:grid-cols-3" data-testid="patient-form">
      <Card className="xl:col-span-2">
        <CardHeader title="Personal information" description="Demographics used for the clinical record and AI report." />
        <CardContent className="grid gap-5 sm:grid-cols-2">
          <Field label="First name" htmlFor="firstName" error={errors.firstName?.message}>
            <Input id="firstName" aria-invalid={!!errors.firstName} {...register('firstName')} data-testid="patient-form-first-name" />
          </Field>
          <Field label="Last name" htmlFor="lastName" error={errors.lastName?.message}>
            <Input id="lastName" aria-invalid={!!errors.lastName} {...register('lastName')} data-testid="patient-form-last-name" />
          </Field>
          <Field label="Gender" htmlFor="gender">
            <Controller
              control={control}
              name="gender"
              render={({ field }) => (
                <SimpleSelect
                  id="gender"
                  value={field.value}
                  onValueChange={field.onChange}
                  options={['Female', 'Male', 'Other'].map((g) => ({ label: g, value: g }))}
                  data-testid="patient-form-gender"
                />
              )}
            />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Age" htmlFor="age" error={errors.age?.message} hint="Auto-filled from DOB">
              <Input
                id="age"
                type="number"
                aria-invalid={!!errors.age}
                {...register('age', { valueAsNumber: true })}
                data-testid="patient-form-age"
              />
            </Field>
            <Field label="Blood group" htmlFor="bloodGroup">
              <Controller
                control={control}
                name="bloodGroup"
                render={({ field }) => (
                  <SimpleSelect
                    id="bloodGroup"
                    value={field.value}
                    onValueChange={field.onChange}
                    options={BLOOD_GROUPS.map((b) => ({ label: b, value: b }))}
                    data-testid="patient-form-blood-group"
                  />
                )}
              />
            </Field>
          </div>
          <Field label="Date of birth" htmlFor="dateOfBirth" error={errors.dateOfBirth?.message}>
            <Input
              id="dateOfBirth"
              type="date"
              aria-invalid={!!errors.dateOfBirth}
              {...register('dateOfBirth')}
              data-testid="patient-form-dob"
            />
          </Field>
          <Field label="Phone" htmlFor="phone" error={errors.phone?.message}>
            <Input
              id="phone"
              type="tel"
              placeholder="+1 (617) 555-0100"
              aria-invalid={!!errors.phone}
              {...register('phone')}
              data-testid="patient-form-phone"
            />
          </Field>
          <Field label="Email" htmlFor="email" error={errors.email?.message} hint="Optional">
            <Input id="email" type="email" aria-invalid={!!errors.email} {...register('email')} data-testid="patient-form-email" />
          </Field>
          <Field label="Address" htmlFor="address">
            <Input id="address" {...register('address')} data-testid="patient-form-address" />
          </Field>
        </CardContent>
      </Card>

      <Card className="flex flex-col">
        <CardHeader title="Clinical context" description="Helps reviewers interpret AI findings." />
        <CardContent className="flex-1 space-y-5">
          <Field label="Referring physician" htmlFor="referringPhysician" error={errors.referringPhysician?.message}>
            <Input
              id="referringPhysician"
              aria-invalid={!!errors.referringPhysician}
              {...register('referringPhysician')}
              data-testid="patient-form-physician"
            />
          </Field>
          <Field label="Status" htmlFor="status">
            <Controller
              control={control}
              name="status"
              render={({ field }) => (
                <SimpleSelect
                  id="status"
                  value={field.value}
                  onValueChange={field.onChange}
                  options={['Active', 'Follow-up', 'Discharged'].map((s) => ({ label: s, value: s }))}
                  data-testid="patient-form-status"
                />
              )}
            />
          </Field>
          <Field label="Known conditions" htmlFor="conditions" hint="Comma separated, e.g. Asthma, COPD">
            <Textarea id="conditions" {...register('conditions')} data-testid="patient-form-conditions" />
          </Field>
          <Controller
            control={control}
            name="smoker"
            render={({ field }) => (
              <label className="flex items-center justify-between rounded-xl border border-border p-3.5">
                <span>
                  <span className="block text-sm font-semibold">Current or former smoker</span>
                  <span className="text-xs text-muted-foreground">Relevant risk factor for lung disease</span>
                </span>
                <Switch checked={field.value} onCheckedChange={field.onChange} aria-label="Smoker" data-testid="patient-form-smoker" />
              </label>
            )}
          />
        </CardContent>
        <CardFooter className="justify-end">
          <Button type="button" variant="secondary" onClick={() => navigate(-1)} data-testid="patient-form-cancel">
            Cancel
          </Button>
          <Button type="submit" loading={isSubmitting} data-testid="patient-form-submit">
            {submitLabel}
          </Button>
        </CardFooter>
      </Card>
    </form>
  );
}
