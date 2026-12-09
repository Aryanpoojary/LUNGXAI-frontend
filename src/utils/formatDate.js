import { format, formatDistanceToNowStrict, isToday, isValid, parseISO } from 'date-fns';

const toDate = (value) => {
  if (!value) return null;
  const d = typeof value === 'string' ? parseISO(value) : value;
  return d instanceof Date && isValid(d) ? d : null;
};

export const formatDate = (value, pattern = 'MMM d, yyyy') => {
  const d = toDate(value);
  return d ? format(d, pattern) : '—';
};

export const formatDateTime = (value) => {
  const d = toDate(value);
  return d ? format(d, 'MMM d, yyyy · HH:mm') : '—';
};

export const formatTime = (value) => {
  const d = toDate(value);
  return d ? format(d, 'HH:mm') : '—';
};

export const formatRelative = (value) => {
  const date = toDate(value);
  if (!date) return '—';
  return isToday(date) ? `Today, ${format(date, 'HH:mm')}` : `${formatDistanceToNowStrict(date)} ago`;
};
