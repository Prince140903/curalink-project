import { fetchWithTimeout } from "./http.js";
import type { NormalizedResult } from "../types/research.js";

interface ESearchResponse {
  esearchresult?: { idlist?: string[] };
}

const extractText = (
  content: string,
  pattern: RegExp,
  fallback = "",
): string => {
  const match = content.match(pattern);
  return match?.[1]?.replace(/\s+/g, " ").trim() || fallback;
};

const parsePubMedArticles = (xml: string): NormalizedResult[] => {
  const articleBlocks =
    xml.match(/<PubmedArticle>[\s\S]*?<\/PubmedArticle>/g) || [];

  return articleBlocks
    .map((block) => {
      const pmid = extractText(block, /<PMID[^>]*>(.*?)<\/PMID>/);
      const title = extractText(
        block,
        /<ArticleTitle>([\s\S]*?)<\/ArticleTitle>/,
        "Untitled PubMed Article",
      )
        .replace(/<[^>]+>/g, "")
        .trim();

      const abstractChunks = Array.from(
        block.matchAll(/<AbstractText[^>]*>([\s\S]*?)<\/AbstractText>/g),
      ).map((m) => m[1].replace(/<[^>]+>/g, " ").trim());

      const summary =
        abstractChunks.join(" ").trim() || "No abstract available from PubMed.";
      const yearText =
        extractText(block, /<PubDate>[\s\S]*?<Year>(\d{4})<\/Year>/) ||
        extractText(block, /<ArticleDate>[\s\S]*?<Year>(\d{4})<\/Year>/) ||
        extractText(block, /<PubMedPubDate[^>]*>[\s\S]*?<Year>(\d{4})<\/Year>/);

      const year = Number.parseInt(yearText, 10);

      return {
        id: pmid || crypto.randomUUID(),
        title,
        summary,
        year: Number.isFinite(year) ? year : 2000,
        source: "PubMed" as const,
        url: pmid
          ? `https://pubmed.ncbi.nlm.nih.gov/${pmid}/`
          : "https://pubmed.ncbi.nlm.nih.gov/",
      };
    })
    .filter((item) => item.title.length > 0);
};

export const fetchPubMedResults = async (
  expandedQuery: string,
  maxResults: number,
  timeoutMs: number,
): Promise<NormalizedResult[]> => {
  const searchUrl =
    `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=pubmed` +
    `&retmode=json&retmax=${maxResults}&sort=relevance&term=${encodeURIComponent(expandedQuery)}`;

  const searchRes = await fetchWithTimeout(searchUrl, timeoutMs);
  if (!searchRes.ok) {
    throw new Error(`PubMed ESearch failed with status ${searchRes.status}`);
  }

  const searchData = (await searchRes.json()) as ESearchResponse;
  const ids = searchData.esearchresult?.idlist?.slice(0, maxResults) ?? [];

  if (!ids.length) {
    return [];
  }

  const fetchUrl =
    `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?db=pubmed` +
    `&retmode=xml&id=${ids.join(",")}`;

  const fetchRes = await fetchWithTimeout(fetchUrl, timeoutMs);
  if (!fetchRes.ok) {
    throw new Error(`PubMed EFetch failed with status ${fetchRes.status}`);
  }

  const xml = await fetchRes.text();
  return parsePubMedArticles(xml).slice(0, maxResults);
};
