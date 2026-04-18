import type { NormalizedResult } from "../types/research.js";

const buildEvidenceList = (
  items: NormalizedResult[],
  source: "PubMed" | "ClinicalTrials.gov",
  prefix: "P" | "T",
): string => {
  const filtered = items.filter((item) => item.source === source);
  if (!filtered.length) {
    return "No data available.";
  }

  return filtered
    .map(
      (item, index) =>
        `[${prefix}${index + 1}] Title: ${item.title}\nSummary: ${item.summary}\nYear: ${item.year}\nURL: ${item.url}`,
    )
    .join("\n\n");
};

export const buildPrompt = (
  disease: string,
  query: string,
  items: NormalizedResult[],
): string => {
  const papers = buildEvidenceList(items, "PubMed", "P");
  const trials = buildEvidenceList(items, "ClinicalTrials.gov", "T");

  return `You are an AI medical research assistant.

You must use only the evidence provided below.
Do not use outside knowledge.
If the evidence is missing or unclear, write exactly: Insufficient evidence in provided data.
Do not fabricate numbers, outcomes, trial phases, sample sizes, or conclusions.
Every factual claim must include at least one citation tag from the provided evidence IDs, such as [P1] or [T2].

Patient Condition: ${disease}
User Query: ${query}

Research Papers:
${papers}

Clinical Trials:
${trials}

Instructions:

* Provide clear and factual insights
* Avoid hallucination
* Base answers strictly on given data

Output format:

1. Overview
2. Key Research Insights
3. Clinical Trials
4. Sources`;
};

export const generateStructuredAnswer = async (
  prompt: string,
  apiKey: string,
  model: string,
  timeoutMs: number,
): Promise<string> => {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  const request = await fetch(
    `https://api-inference.huggingface.co/models/${model}`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        inputs: prompt,
        parameters: {
          max_new_tokens: 800,
          temperature: 0.15,
          top_p: 0.9,
          repetition_penalty: 1.05,
          return_full_text: false,
        },
        options: {
          wait_for_model: true,
          use_cache: false,
        },
      }),
      signal: controller.signal,
    },
  ).finally(() => clearTimeout(timeout));

  if (!request.ok) {
    const errText = await request.text();
    throw new Error(
      `Hugging Face request failed: ${request.status} ${errText}`,
    );
  }

  const data = (await request.json()) as
    | Array<{ generated_text?: string }>
    | { generated_text?: string };

  if (Array.isArray(data)) {
    return (
      data[0]?.generated_text?.trim() ||
      "Insufficient evidence in provided data."
    );
  }

  return (
    data.generated_text?.trim() || "Insufficient evidence in provided data."
  );
};

export const createFallbackAnswer = (items: NormalizedResult[]): string => {
  const papers = items.filter((item) => item.source === "PubMed");
  const trials = items.filter((item) => item.source === "ClinicalTrials.gov");

  const overview =
    papers.length || trials.length
      ? `- Retrieved ${papers.length} research papers and ${trials.length} clinical trials from provided sources.`
      : "- Insufficient evidence in provided data.";

  const insights =
    papers
      .slice(0, 3)
      .map((item, idx) => `- ${item.title} (${item.year}) [P${idx + 1}]`)
      .join("\n") || "- Insufficient evidence in provided data.";

  const trialSummary =
    trials
      .slice(0, 3)
      .map((item, idx) => `- ${item.title} (${item.year}) [T${idx + 1}]`)
      .join("\n") || "- Insufficient evidence in provided data.";

  const sources = items
    .slice(0, 8)
    .map(
      (item, index) =>
        `[S${index + 1}] ${item.title} | ${item.year} | ${item.source} | ${item.url}`,
    )
    .join("\n");

  return `1. Overview\n${overview}\n\n2. Key Research Insights\n${insights}\n\n3. Clinical Trials\n${trialSummary}\n\n4. Sources\n${sources}`;
};
