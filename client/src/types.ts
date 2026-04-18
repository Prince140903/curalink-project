export type ResearchSource = "PubMed" | "ClinicalTrials.gov";

export interface RawResult {
  id: string;
  title: string;
  summary: string;
  year: number;
  source: ResearchSource;
  url: string;
  relevanceScore?: number;
}

export interface QueryResponse {
  answer: string;
  sources: Array<{
    title: string;
    source: ResearchSource;
    url: string;
    year: number;
  }>;
  rawData: RawResult[];
}

export interface QueryRequest {
  disease: string;
  query: string;
  location?: string;
}
