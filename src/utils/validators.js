import { z } from 'zod';
const email = z.string().trim().min(1, 'Email is required').email('Enter a valid email address');
const password = z.string().min(6, 'Use at least 6 characters');
export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Password is required'),
  remember: z.boolean().optional(),
});
export const registerSchema = z
  .object({
    name: z.string().trim().min(2, 'Enter your full name'),
    email,
    institution: z.string().trim().min(2, 'Enter your hospital or institution'),
    role: z.enum(['Radiologist', 'Pulmonologist', 'Clinician', 'Administrator']),
    password,
    confirmPassword: z.string(),
    terms: z.boolean().refine((v) => v, 'You must accept the terms'),
  })
  .refine((d) => d.password === d.confirmPassword, { path: ['confirmPassword'], message: 'Passwords do not match' });
export const forgotPasswordSchema = z.object({ email });
export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: password,
    confirmPassword: z.string(),
  })
  .refine((d) => d.newPassword === d.confirmPassword, { path: ['confirmPassword'], message: 'Passwords do not match' });
export const profileSchema = z.object({
  name: z.string().trim().min(2, 'Enter your full name'),
  email,
  phone: z.string().trim().optional(),
  institution: z.string().trim().min(2, 'Required'),
  licenseNo: z.string().trim().optional(),
  specialty: z.string().trim().optional(),
  experienceYears: z.string().trim().optional(),
  bio: z.string().trim().optional(),
});
export const patientSchema = z.object({
  firstName: z.string().trim().optional(),
  lastName: z.string().trim().optional(),
  gender: z.enum(['Male', 'Female', 'Other']).optional(),
  age: z.union([z.number().int().min(0).max(120), z.nan()]).optional(),
  dateOfBirth: z.string().optional(),
  phone: z.string().trim().nullish(),
  email: z.union([z.literal(''), z.string().email('Enter a valid email')]).nullish(),
  bloodGroup: z.string().optional(),
  address: z.string().trim().optional(),
  smoker: z.boolean().optional(),
  conditions: z.string().optional(),
  referringPhysician: z.string().trim().optional(),
  status: z.enum(['Active', 'Follow-up', 'Discharged']).optional(),
});
