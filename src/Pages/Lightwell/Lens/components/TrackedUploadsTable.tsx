import { useState } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Content, Stack, StackItem, Truncate } from '@patternfly/react-core';
import { DataViewState } from '@patternfly/react-data-view/dist/dynamic/DataView';

import { useLightwellNavigateTo } from 'Hooks/Lightwell/navigation/useLightwellNavigateTo';
import {
  LwDataView,
  type LwDataViewPaginationProps,
  type LwDataViewTh,
  type LwDataViewTr,
} from 'kit/components/assemblies';
import { LwButton, LwErrorState } from 'kit/components/primitives';
import type {
  CompletedCoverageReport,
  CoverageReportResponse,
} from 'services/Lightwell/CoverageReportsApi';
import { useCoverageReportsQuery } from 'services/Lightwell/CoverageReportsQueries';

import { LIGHTWELL_LENS_USE_MOCK } from '../../constants';
import { getMockReportsList, MOCK_COVERAGE_REPORTS_QUERY_KEY } from '../../mockCoverageReports';
import RelativeTimestamp from '../../components/RelativeTimestamp';
import { getMatchedPackagePercentage } from '../charts/matchDonutModel';

const DEFAULT_PER_PAGE = 10;

const COLUMNS: LwDataViewTh[] = [
  { cell: 'Name', props: { width: 20 } },
  { cell: 'Uploaded', props: { width: 15 } },
  { cell: 'Last analyzed', props: { width: 15 } },
  { cell: 'Match analysis', props: { width: 15 } },
  { cell: 'Packages covered', props: { width: 15 } },
  { cell: 'Exact matches', props: { width: 10 } },
  { cell: 'Partial matches', props: { width: 10 } },
];

const coveredCount = (report: CompletedCoverageReport) =>
  report.exact_matches + report.partial_matches;

const formatPackagesCovered = (report: CompletedCoverageReport): string =>
  report.total > 0
    ? `${coveredCount(report).toLocaleString()} / ${report.total.toLocaleString()}`
    : '—';

const TrackedUploadsTable = () => {
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(DEFAULT_PER_PAGE);
  const { navigateToLensReport } = useLightwellNavigateTo();

  const mockReportsQuery = useQuery({
    queryKey: [MOCK_COVERAGE_REPORTS_QUERY_KEY, page, perPage],
    queryFn: () => getMockReportsList(page, perPage),
    placeholderData: keepPreviousData,
    enabled: LIGHTWELL_LENS_USE_MOCK,
  });
  const apiReportsQuery = useCoverageReportsQuery(page, perPage, !LIGHTWELL_LENS_USE_MOCK);
  const { data, isLoading, isPlaceholderData, isError } = LIGHTWELL_LENS_USE_MOCK
    ? mockReportsQuery
    : apiReportsQuery;

  const reports = data?.data ?? [];
  const count = data?.meta?.count ?? 0;

  const rows: LwDataViewTr[] = reports.map((report: CoverageReportResponse) => ({
    id: report.uuid,
    row: [
      {
        cell: (
          <LwButton
            variant='link'
            isInline
            aria-label={report.filename || report.uuid}
            onClick={() =>
              navigateToLensReport(
                report.uuid,
                report.filename ? { state: { filename: report.filename } } : undefined,
              )
            }
          >
            <code>
              <Truncate content={report.filename || report.uuid} position='middle' />
            </code>
          </LwButton>
        ),
      },
      { cell: <RelativeTimestamp date={report.created_at} />, props: { modifier: 'nowrap' } },
      {
        cell:
          report.status === 'completed' ? <RelativeTimestamp date={report.completed_at} /> : '—',
        props: { modifier: 'nowrap' },
      },
      {
        cell: report.status === 'completed' ? `${getMatchedPackagePercentage(report)}%` : '—',
        props: { modifier: 'nowrap' },
      },
      {
        cell: report.status === 'completed' ? formatPackagesCovered(report) : '—',
        props: { modifier: 'nowrap' },
      },
      {
        cell: report.status === 'completed' ? report.exact_matches.toLocaleString() : '—',
        props: { modifier: 'nowrap' },
      },
      {
        cell: report.status === 'completed' ? report.partial_matches.toLocaleString() : '—',
        props: { modifier: 'nowrap' },
      },
    ],
  }));

  const pagination: LwDataViewPaginationProps = {
    itemCount: count,
    page,
    perPage,
    onSetPage: (_event, newPage) => setPage(newPage),
    onPerPageSelect: (_event, newPerPage, newPage) => {
      setPerPage(newPerPage);
      setPage(newPage);
    },
  };

  return (
    <Stack hasGutter>
      <StackItem>
        <Content component='h3'>Your tracked uploads</Content>
      </StackItem>
      <StackItem>
        <LwDataView
          aria-label='Tracked uploads table'
          ouiaId='lightwell-tracked-uploads-table'
          containerOuiaId='lightwell-tracked-uploads'
          isCardless
          isNoPlainOnGlass={false}
          columns={COLUMNS}
          rows={rows}
          pagination={pagination}
          isLoading={isLoading}
          isPlaceholderData={isPlaceholderData}
          activeState={isError ? DataViewState.error : undefined}
          bodyStates={{
            [DataViewState.error]: (
              <LwErrorState
                titleText='Unable to load tracked uploads'
                bodyText='There was an error retrieving data. Check your connection and try again.'
                customFooter={<></>}
              />
            ),
          }}
          emptyState={{
            noData: {
              titleText: 'No tracked uploads yet',
              bodyText: 'Uploads you track will appear here.',
            },
          }}
        />
      </StackItem>
    </Stack>
  );
};

export default TrackedUploadsTable;
