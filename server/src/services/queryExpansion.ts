import type { QueryPayload } from "../types/research.js";

const COMMON_MEDICAL_TERMS: Record<string, string[]> = {
  "deep brain stimulation": ["DBS", "neuromodulation", "brain stimulation"],
  "gene therapy": ["genetic therapy", "vector-based therapy"],
  inflammation: ["immune response", "cytokine"],
  biomarker: ["diagnostic marker", "predictive marker"],
};

export const expandQuery = ({ disease, query }: QueryPayload): string => {
  const diseaseClean = disease.trim();
  const queryClean = query.trim();
  const key = queryClean.toLowerCase();
  const expansions = COMMON_MEDICAL_TERMS[key] ?? [];

  const parts = [
    `(${queryClean})`,
    expansions.length ? `(${expansions.join(" OR ")})` : "",
    `(${diseaseClean})`,
  ].filter(Boolean);

  return parts.join(" AND ");
};
