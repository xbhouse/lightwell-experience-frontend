import { useMemo } from 'react';
import { useRemoteHook } from '@scalprum/react-core';
import { useFlag } from '@unleash/proxy-client-react';
import { CardBody, Content, PageSection } from '@patternfly/react-core';
import {
  LwPageHeader,
  PageChromeSlot,
  PageChromeSlots,
  PageTitleStack,
} from 'kit/components/assemblies';
import { LwCard } from 'kit/components/primitives';
import { useAppContext } from 'middleware/AppContext';
import { isFeatureOn } from 'services/Features/FeatureApi';
import { useManifestUpload } from './hooks/useManifestUpload';
import AnalysisProgress from './components/AnalysisProgress';
import ManifestFormatPopover from './components/ManifestFormatPopover';
import GenerateSbomPopover from './components/GenerateSbomPopover';
import TrackedUploadsTable from './components/TrackedUploadsTable';
import FileUploadCard from '../components/FileUploadCard';
import { useLightwellRootPath } from '../../../Hooks/Lightwell/navigation/useLightwellRootPath';
import { ExclamationTriangleIcon } from '@patternfly/react-icons/dist/esm/icons/exclamation-triangle-icon';

const DROP_LAST_CHROME_SEGMENT_OPTIONS = { dropLastChromeSegment: true };

const ManifestUpload = () => {
  const { features } = useAppContext();
  const showTrackedUploads = isFeatureOn(features?.lightwelllenscoveragetracking);

  const { uploadProps } = useManifestUpload();
  const { step, reportUUID, file, fileError, processError, onDropAccepted, onRetry } = uploadProps;
  const showProgress = step === 'uploading' || step === 'analyzing' || !!processError;

  const rootPath = useLightwellRootPath();
  const appBreadcrumbsEnabled = useFlag('platform.chrome.app-breadcrumbs');
  const breadcrumbs = useMemo(
    () => [{ pathname: `${rootPath}/lens`, title: 'Lightwell Lens' }],
    [rootPath],
  );

  useRemoteHook({
    scope: 'chrome',
    module: './breadcrumbs/useReplaceBreadcrumbs',
    args: appBreadcrumbsEnabled ? [breadcrumbs, DROP_LAST_CHROME_SEGMENT_OPTIONS] : [[]],
  });

  return (
    <>
      <LwPageHeader hero>
        <PageChromeSlots>
          <PageChromeSlot>
            <PageTitleStack
              title='Lens'
              description='Get an analysis of your stack against the Lightwell Network catalog to immediately surface missing components, alternative options, and compatibility insights.'
              ouiaId='lightwell-coverage-header'
            />
          </PageChromeSlot>
          <PageChromeSlot>
            {showProgress ? (
              <LwCard isGlass={false}>
                <CardBody>
                  <AnalysisProgress
                    step={step}
                    reportUUID={reportUUID}
                    processError={processError}
                    onRetry={onRetry}
                  />
                </CardBody>
              </LwCard>
            ) : (
              <FileUploadCard
                title='Select your manifest file'
                isHorizontal={false}
                action={<ManifestFormatPopover />}
                file={file}
                fileError={fileError}
                onDropAccepted={onDropAccepted}
                footer={
                  <Content
                    component='small'
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 'var(--pf-t--global--spacer--xs)',
                      marginTop: 'var(--pf-t--global--spacer--md)',
                    }}
                  >
                    <ExclamationTriangleIcon />
                    All uploaded files are saved for up to 90 days.
                  </Content>
                }
              />
            )}
          </PageChromeSlot>
        </PageChromeSlots>
        <PageChromeSlots>
          <PageChromeSlot>
            <Content>
              Supported formats: CSV, CycloneDX, SPDX, POM, requirements.txt
              <br />
              Analysis of a pom.xml is not accurate by itself, because it does not include all
              dependencies.
              <br />
              Upload an SBOM for a more accurate analysis. <GenerateSbomPopover />
              <br />
              File size limit: Up to 10MB for POM files. Up to 15MB for all other supported formats.
            </Content>
          </PageChromeSlot>
        </PageChromeSlots>
      </LwPageHeader>
      {showTrackedUploads ? (
        <PageSection aria-label='Your tracked uploads' hasBodyWrapper={false}>
          <LwCard>
            <CardBody>
              <TrackedUploadsTable />
            </CardBody>
          </LwCard>
        </PageSection>
      ) : null}
    </>
  );
};

export default ManifestUpload;
