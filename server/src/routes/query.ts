import { Router } from "express";
import { QueryHistory } from "../models/QueryHistory.js";
import { fetchClinicalTrialsResults } from "../services/clinicalTrialsService.js";
import { expandQuery } from "../services/queryExpansion.js";
import {
  buildPrompt,
  createFallbackAnswer,
  generateStructuredAnswer,
} from "../services/huggingfaceService.js";
import { fetchPubMedResults } from "../services/pubmedService.js";
import { rankAndSelect } from "../services/rankingService.js";
import type { QueryPayload, QueryResponse } from "../types/research.js";

const router = Router();

const toSafeString = (value: unknown): string =>
  typeof value === "string" ? value.trim() : "";

router.post("/query", async (req, res) => {
  const start = Date.now();
  try {
    const disease = toSafeString(req.body?.disease);
    const query = toSafeString(req.body?.query);
    const location = toSafeString(req.body?.location);

    if (!disease || !query) {
      return res
        .status(400)
        .json({ error: "Both disease and query are required." });
    }

    const payload: QueryPayload = { disease, query, location };
    const expandedQuery = expandQuery(payload);

    const pubmedMax = Number.parseInt(
      process.env.PUBMED_MAX_RESULTS || "10",
      10,
    );
    const trialsMax = Number.parseInt(
      process.env.CLINICAL_TRIALS_MAX_RESULTS || "10",
      10,
    );
    const timeoutMs = Number.parseInt(
      process.env.REQUEST_TIMEOUT_MS || "20000",
      10,
    );

    const [papers, trials] = await Promise.all([
      fetchPubMedResults(
        expandedQuery,
        Math.min(10, pubmedMax),
        timeoutMs,
      ).catch(() => []),
      fetchClinicalTrialsResults(
        expandedQuery,
        location,
        Math.min(10, trialsMax),
        timeoutMs,
      ).catch(() => []),
    ]);

    const selected = rankAndSelect(
      [...papers, ...trials],
      disease,
      query,
      5,
      8,
    );

    const model =
      process.env.HUGGINGFACE_MODEL || "mistralai/Mistral-7B-Instruct";
    const apiKey = process.env.HUGGINGFACE_API_KEY || "";
    const prompt = buildPrompt(disease, query, selected);

    let answer = "";
    if (apiKey) {
      answer = await generateStructuredAnswer(
        prompt,
        apiKey,
        model,
        timeoutMs,
      ).catch(() => "");
    }

    if (!answer) {
      answer = createFallbackAnswer(selected);
    }

    const sources = selected.map((item) => ({
      title: item.title,
      source: item.source,
      url: item.url,
      year: item.year,
    }));

    const uniqueSources = Array.from(
      new Map(sources.map((item) => [item.url, item])).values(),
    );

    const response: QueryResponse = {
      answer,
      sources: uniqueSources,
      rawData: selected,
    };

    void QueryHistory.create({
      disease,
      query,
      location,
      expandedQuery,
      answer,
      sources: uniqueSources,
      rawData: selected,
    }).catch(() => {
      return;
    });

    const elapsed = Date.now() - start;
    console.log(
      `[POST /api/query] papers=${papers.length} trials=${trials.length} selected=${selected.length} elapsedMs=${elapsed}`,
    );

    return res.json(response);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unexpected server error";
    return res.status(500).json({ error: message });
  }
});

export default router;
