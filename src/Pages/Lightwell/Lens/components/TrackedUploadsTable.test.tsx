import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import TrackedUploadsTable from './TrackedUploadsTable';
import type { CoverageReportsListResponse } from 'services/Lightwell/CoverageReportsApi';
import { useCoverageReportsQuery } from 'services/Lightwell/CoverageReportsQueries';
import { ReactQueryTestWrapper } from 'testingHelpers';

jest.mock('services/Lightwell/CoverageReportsQueries', () => ({
  useCoverageReportsQuery: jest.fn(),
}));

const mockNavigateToLensReport = jest.fn();

jest.mock('Hooks/Lightwell/navigation/useLightwellNavigateTo', () => ({
  useLightwellNavigateTo: jest.fn(() => ({
    navigateToLens: jest.fn(),
    navigateToLensReport: mockNavigateToLensReport,
  })),
}));

const reports: CoverageReportsListResponse['data'] = [
  {
    uuid: 'report-1',
    filename: 'Vuln-Report_2026-08-18.csv',
    status: 'completed',
    created_at: '2026-08-18T00:00:00Z',
    completed_at: '2026-08-18T00:00:01Z',
    total: 1830,
    exact_matches: 1100,
    partial_matches: 270,
    unmatched: 460,
    ecosystem_coverage_summary: [],
    cve_summary: { critical: 23, important: 76, moderate: 27, low: 15 },
  },
  {
    uuid: 'report-2',
    filename: 'requirements.txt',
    status: 'completed',
    created_at: '2026-08-19T00:00:00Z',
    completed_at: '2026-08-19T00:00:01Z',
    total: 10,
    exact_matches: 8,
    partial_matches: 2,
    unmatched: 0,
    ecosystem_coverage_summary: [],
    cve_summary: { critical: 0, important: 0, moderate: 0, low: 0 },
  },
  {
    // Legacy report created before the backend persisted filenames.
    uuid: 'report-3',
    status: 'completed',
    created_at: '2026-08-20T00:00:00Z',
    completed_at: '2026-08-20T00:00:01Z',
    total: 4,
    exact_matches: 4,
    partial_matches: 0,
    unmatched: 0,
    ecosystem_coverage_summary: [],
    cve_summary: { critical: 0, important: 0, moderate: 0, low: 0 },
  },
];

const listResponse: CoverageReportsListResponse = {
  data: reports,
  links: { first: '?offset=0', last: '?offset=40' },
  meta: { count: 42, limit: 10, offset: 0 },
};

const emptyResponse: CoverageReportsListResponse = {
  data: [],
  links: { first: '?offset=0', last: '?offset=0' },
  meta: { count: 0, limit: 10, offset: 0 },
};

const defaultQuery = {
  data: listResponse,
  isLoading: false,
  isPlaceholderData: false,
  isError: false,
};

const renderTrackedUploadsTable = () =>
  render(
    <ReactQueryTestWrapper>
      <TrackedUploadsTable />
    </ReactQueryTestWrapper>,
  );

describe('TrackedUploadsTable', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (useCoverageReportsQuery as jest.Mock).mockReturnValue(defaultQuery);
  });

  it('renders the tracked uploads heading inside the table card', () => {
    renderTrackedUploadsTable();

    expect(screen.getByRole('heading', { name: 'Your tracked uploads' })).toBeInTheDocument();
  });

  it('fetches the first page at the default page size', () => {
    renderTrackedUploadsTable();

    expect(useCoverageReportsQuery).toHaveBeenCalledWith(1, 10, true);
  });

  it('renders each tracked upload with its match summary', () => {
    renderTrackedUploadsTable();

    expect(screen.getByRole('button', { name: 'Vuln-Report_2026-08-18.csv' })).toBeInTheDocument();
    expect(document.querySelector('time[datetime="2026-08-18T00:00:00.000Z"]')).toHaveTextContent(
      /ago$/,
    );
    expect(document.querySelector('time[datetime="2026-08-18T00:00:01.000Z"]')).toHaveTextContent(
      /ago$/,
    );
    expect(screen.getByText('1,370 / 1,830')).toBeInTheDocument();
    expect(screen.getByText('1,100')).toBeInTheDocument();
    expect(screen.getByText('75%')).toBeInTheDocument();

    expect(screen.getByRole('button', { name: 'requirements.txt' })).toBeInTheDocument();
    expect(document.querySelector('time[datetime="2026-08-19T00:00:00.000Z"]')).toHaveTextContent(
      /ago$/,
    );
    expect(screen.getByText('10 / 10')).toBeInTheDocument();
    expect(screen.getByText('8')).toBeInTheDocument();
  });

  it('opens the report view, passing the filename in router state', async () => {
    renderTrackedUploadsTable();

    await userEvent.click(screen.getByRole('button', { name: 'Vuln-Report_2026-08-18.csv' }));
    expect(mockNavigateToLensReport).toHaveBeenCalledWith('report-1', {
      state: { filename: 'Vuln-Report_2026-08-18.csv' },
    });
  });

  it('shows the UUID for reports without a persisted filename', async () => {
    renderTrackedUploadsTable();

    await userEvent.click(screen.getByRole('button', { name: 'report-3' }));
    expect(mockNavigateToLensReport).toHaveBeenCalledWith('report-3', undefined);
  });

  it('shows the empty state when no uploads are tracked', () => {
    (useCoverageReportsQuery as jest.Mock).mockReturnValue({
      ...defaultQuery,
      data: emptyResponse,
    });

    renderTrackedUploadsTable();

    expect(screen.getByText('No tracked uploads yet')).toBeInTheDocument();
    expect(screen.getByText('Uploads you track will appear here.')).toBeInTheDocument();
  });

  it('shows the error state when the list cannot be loaded', () => {
    (useCoverageReportsQuery as jest.Mock).mockReturnValue({
      ...defaultQuery,
      data: undefined,
      isError: true,
    });

    renderTrackedUploadsTable();

    expect(screen.getByText('Unable to load tracked uploads')).toBeInTheDocument();
  });
});
