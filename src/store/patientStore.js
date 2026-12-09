import { createStore } from './createStore';
export const patientStore = createStore({
  search: '',
  gender: 'all',
  status: 'all',
  view: 'table',
  page: 1,
});
