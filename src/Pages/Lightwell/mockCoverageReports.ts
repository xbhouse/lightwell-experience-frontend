import type {
  CompletedCoverageReport,
  CoverageReportsListResponse,
} from 'services/Lightwell/CoverageReportsApi';
import type { ManifestUploadCardProps } from './Lens/components/ManifestUploadCard';

const mockReportUuid = (index: number) =>
  `00000000-0000-4000-8000-${String(index + 1).padStart(12, '0')}`;

export const MOCK_REPORT: CompletedCoverageReport = {
  uuid: mockReportUuid(0),
  status: 'completed',
  created_at: '2026-08-18T00:00:00Z',
  completed_at: '2026-08-18T00:00:01Z',
  total: 1830,
  skipped_entries: 3,
  exact_matches: 1100,
  partial_matches: 270,
  unmatched: 460,
  cve_summary: { critical: 23, important: 76, moderate: 27, low: 15 },
  ecosystem_coverage_summary: [
    {
      ecosystem: 'Python',
      supported: true,
      total: 400,
      exact_matches: 270,
      partial_matches: 70,
      unmatched: 60,
    },
    {
      ecosystem: 'Java',
      supported: true,
      total: 650,
      exact_matches: 450,
      partial_matches: 110,
      unmatched: 90,
    },
    {
      ecosystem: 'Go',
      supported: false,
      total: 150,
      exact_matches: 0,
      partial_matches: 0,
      unmatched: 150,
    },
    {
      ecosystem: 'C#',
      supported: false,
      total: 50,
      exact_matches: 0,
      partial_matches: 0,
      unmatched: 50,
    },
    {
      ecosystem: 'Rust',
      supported: false,
      total: 30,
      exact_matches: 0,
      partial_matches: 0,
      unmatched: 30,
    },
    {
      ecosystem: 'JavaScript',
      supported: true,
      total: 550,
      exact_matches: 380,
      partial_matches: 90,
      unmatched: 80,
    },
  ],
};

const mockUploadProps: ManifestUploadCardProps = {
  file: undefined,
  fileError: undefined,
  processError: undefined,
  step: 'select',
  reportUUID: '',
  onDropAccepted: () => undefined,
  onRetry: () => undefined,
};

export const MOCK_UPLOAD = {
  uploadProps: mockUploadProps,
};

export const MOCK_REPORT_VIEW = {
  filename: 'Vuln-Report_2026-08-18.csv',
  report: MOCK_REPORT,
  isLoading: false,
  isError: false,
  error: null,
};

export const MOCK_COVERAGE_REPORTS_QUERY_KEY = 'lightwell-coverage-reports-mock';

const TRACKED_UPLOAD_FILENAMES = [
  MOCK_REPORT_VIEW.filename,
  'requirements.txt',
  'sbom-cyclonedx.json',
  'pom.xml',
];

const buildMockReports = (index: number): CompletedCoverageReport => {
  const createdAt = new Date(Date.parse(MOCK_REPORT.created_at) - index * 24 * 60 * 60 * 1000);
  const total = 120 + index * 37;
  const exact = Math.round(total * 0.6);
  const partial = Math.round(total * 0.15);

  const report: CompletedCoverageReport =
    index === 0
      ? MOCK_REPORT
      : {
          ...MOCK_REPORT,
          uuid: mockReportUuid(index),
          created_at: createdAt.toISOString(),
          completed_at: new Date(createdAt.getTime() + 1000).toISOString(),
          total,
          exact_matches: exact,
          partial_matches: partial,
          unmatched: total - exact - partial,
          ecosystem_coverage_summary: [],
        };

  return {
    ...report,
    // One legacy report without a persisted filename exercises the UUID fallback.
    ...(index === 2
      ? {}
      : { filename: TRACKED_UPLOAD_FILENAMES[index % TRACKED_UPLOAD_FILENAMES.length] }),
  };
};

export const MOCK_REPORTS: CompletedCoverageReport[] = Array.from({ length: 24 }, (_, index) =>
  buildMockReports(index),
);

export const getMockReportsList = (page: number, limit: number): CoverageReportsListResponse => {
  const offset = (page - 1) * limit;
  return {
    data: MOCK_REPORTS.slice(offset, offset + limit),
    links: { first: '', last: '' },
    meta: { count: MOCK_REPORTS.length, limit, offset },
  };
};
