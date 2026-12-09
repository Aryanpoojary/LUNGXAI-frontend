import { useQuery } from '@tanstack/react-query';
import { analyticsApi } from '@/services/analytics.api';
import { QUERY_KEYS } from '@/utils/constants';
export const useAnalytics = () => useQuery({ queryKey: QUERY_KEYS.analytics, queryFn: analyticsApi.overview });
