import { keepPreviousData, useMutation, useQuery } from '@tanstack/react-query';

import {
  createCoverageReport,
  getCoverageReport,
  getCoverageReportPackages,
  getCoverageReports,
  type CoverageReportPackageFilters,
} from './CoverageReportsApi';

export const COVERAGE_REPORT_KEY = 'COVERAGE_REPORT_KEY';
export const COVERAGE_REPORT_PACKAGES_KEY = 'COVERAGE_REPORT_PACKAGES_KEY';
export const COVERAGE_REPORTS_KEY = 'COVERAGE_REPORTS_KEY';

const COVERAGE_REPORT_POLLING_TIME = 5000;

export const useCoverageReportQuery = (uuid: string, polling = false, enabled = true) =>
  useQuery({
    queryKey: [COVERAGE_REPORT_KEY, uuid],
    queryFn: () => getCoverageReport(uuid),
    enabled: enabled && !!uuid,
    retry: false, // Surface errors immediately on the progress card
    refetchInterval: polling ? COVERAGE_REPORT_POLLING_TIME : undefined,
    refetchIntervalInBackground: false,
    refetchOnWindowFocus: polling,
    meta: {
      title: 'Error loading coverage report',
      id: 'get-coverage-report-error',
    },
  });

export const useCoverageReportPackagesQuery = (
  uuid: string,
  page: number,
  limit: number,
  filters?: CoverageReportPackageFilters,
  enabled = true,
) =>
  useQuery({
    queryKey: [COVERAGE_REPORT_PACKAGES_KEY, uuid, page, limit, filters],
    queryFn: () => getCoverageReportPackages(uuid, page, limit, filters),
    placeholderData: keepPreviousData,
    staleTime: 60000,
    enabled: enabled && !!uuid,
    meta: {
      title: 'Error loading coverage report packages',
      id: 'get-coverage-report-packages-error',
    },
  });

// The table is the only consumer today.
export const useCoverageReportsQuery = (page: number, limit: number, enabled = true) =>
  useQuery({
    queryKey: [COVERAGE_REPORTS_KEY, page, limit],
    queryFn: () => getCoverageReports(page, limit),
    enabled,
    placeholderData: keepPreviousData,
    // Always refetch on mount so returning from the report page shows current state.
    refetchOnMount: 'always',
    staleTime: 60000,
    meta: {
      title: 'Error loading coverage reports',
      id: 'list-coverage-reports-error',
    },
  });

// Errors are handled inline by the calling hooks (useManifestUpload, useCoverageReport)
export const useCreateCoverageReportMutation = () =>
  useMutation({
    mutationFn: ({ file, catalog_source }: { file: File; catalog_source?: string }) =>
      createCoverageReport(file, catalog_source),
  });
