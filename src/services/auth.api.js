import { api } from './api';

function normalizeUser(raw) {
  if (!raw) return raw;
  return {
    ...raw,
    name: raw.name ?? raw.full_name ?? raw.email ?? 'User',
    licenseNo: raw.licenseNo ?? raw.license_no ?? '',
    experienceYears: raw.experienceYears ?? raw.experience_years ?? '',
    avatarUrl: raw.avatarUrl ?? raw.avatar_url ?? undefined,
  };
}

export const authApi = {
  login: async (payload) => {
    const form = new URLSearchParams();
    form.append('username', payload.email);
    form.append('password', payload.password);
    const { data: tokenData } = await api.post('/auth/login', form, {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    });
    const token = tokenData.access_token;
    const { data: user } = await api.get('/auth/me', {
      headers: { Authorization: `Bearer ${token}` },
    });
    return { user: normalizeUser(user), token };
  },
  register: async (payload) => {
    await api.post('/auth/register', {
      full_name: payload.name,
      email: payload.email,
      password: payload.password,
    });
    return authApi.login({ email: payload.email, password: payload.password });
  },
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }).then((r) => r.data),
  me: () => api.get('/auth/me').then((r) => normalizeUser(r.data)),
  updateProfile: (data) =>
    api
      .patch('/auth/me', {
        ...(data.name !== undefined && { full_name: data.name }),
        ...(data.email !== undefined && { email: data.email }),
        ...(data.phone !== undefined && { phone: data.phone }),
        ...(data.institution !== undefined && { institution: data.institution }),
        ...(data.licenseNo !== undefined && { license_no: data.licenseNo }),
        ...(data.specialty !== undefined && { specialty: data.specialty }),
        ...(data.experienceYears !== undefined && { experience_years: data.experienceYears }),
        ...(data.bio !== undefined && { bio: data.bio }),
        ...(data.avatarUrl !== undefined && { avatar_url: data.avatarUrl }),
      })
      .then((r) => normalizeUser(r.data)),
  changePassword: (payload) => api.post('/auth/password/change', payload).then((r) => r.data),
  logout: () => api.post('/auth/logout').then((r) => r.data),
};
