import { fetchWithTimeout } from "./http.js";
import type { NormalizedResult } from "../types/research.js";

interface TrialStudy {
  protocolSection?: {
    identificationModule?: {
      nctId?: string;
      briefTitle?: string;
    };
    descriptionModule?: {
      briefSummary?: string;
      detailedDescription?: string;
    };
    statusModule?: {
      startDateStruct?: { date?: string };
      lastUpdatePostDateStruct?: { date?: string };
      overallStatus?: string;
    };
    contactsLocationsModule?: {
      locations?: Array<{ city?: string; country?: string }>;
    };
  };
}

interface ClinicalTrialsResponse {
  studies?: TrialStudy[];
}

const extractYear = (dateText?: string): number | undefined => {
  if (!dateText) return undefined;
  const yearMatch = dateText.match(/(\d{4})/);
  return yearMatch ? Number.parseInt(yearMatch[1], 10) : undefined;
};

export const fetchClinicalTrialsResults = async (
  expandedQuery: string,
  location: string | undefined,
  maxResults: number,
  timeoutMs: number,
): Promise<NormalizedResult[]> => {
  const terms = location?.trim()
    ? `${expandedQuery} ${location.trim()}`
    : expandedQuery;
  const url =
    `https://clinicaltrials.gov/api/v2/studies?format=json&pageSize=${maxResults}` +
    `&query.term=${encodeURIComponent(terms)}`;

  const res = await fetchWithTimeout(url, timeoutMs);
  if (!res.ok) {
    throw new Error(`ClinicalTrials fetch failed with status ${res.status}`);
  }

  const data = (await res.json()) as ClinicalTrialsResponse;
  const studies = data.studies ?? [];

  return studies.slice(0, maxResults).map((study, idx) => {
    const id =
      study.protocolSection?.identificationModule?.nctId || `trial-${idx}`;
    const title =
      study.protocolSection?.identificationModule?.briefTitle ||
      "Untitled Clinical Trial";
    const status = study.protocolSection?.statusModule?.overallStatus;
    const firstLocation =
      study.protocolSection?.contactsLocationsModule?.locations?.[0];
    const trialLocation = [firstLocation?.city, firstLocation?.country]
      .filter(Boolean)
      .join(", ");

    const summaryBase =
      study.protocolSection?.descriptionModule?.briefSummary ||
      study.protocolSection?.descriptionModule?.detailedDescription ||
      "No summary available from ClinicalTrials.gov.";

    const summary = [
      summaryBase,
      status ? `Status: ${status}` : "",
      trialLocation ? `Location: ${trialLocation}` : "",
    ]
      .filter(Boolean)
      .join(" | ");

    const year =
      extractYear(
        study.protocolSection?.statusModule?.lastUpdatePostDateStruct?.date,
      ) ??
      extractYear(study.protocolSection?.statusModule?.startDateStruct?.date) ??
      2000;

    return {
      id,
      title,
      summary,
      year,
      source: "ClinicalTrials.gov" as const,
      url: `https://clinicaltrials.gov/study/${id}`,
    };
  });
};
