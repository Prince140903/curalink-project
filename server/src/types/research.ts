export type ResearchSource = "PubMed" | "ClinicalTrials.gov";

export interface NormalizedResult {
  id: string;
  title: string;
  summary: string;
  year: number;
  source: ResearchSource;
  url: string;
  relevanceScore?: number;
}

export interface QueryPayload {
  disease: string;
  query: string;
  location?: string;
}

export interface QueryResponse {
  answer: string;
  sources: Array<{
    title: string;
    source: ResearchSource;
    url: string;
    year: number;
  }>;
  rawData: NormalizedResult[];
}
