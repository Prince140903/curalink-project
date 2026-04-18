import type { QueryResponse, RawResult } from "../types";

interface ResultsViewProps {
  result: QueryResponse;
}

const getSectionBody = (
  answer: string,
  heading: string,
  nextHeading?: string,
): string[] => {
  const start = answer.indexOf(heading);
  if (start === -1) return [];
  const from = start + heading.length;
  const end = nextHeading ? answer.indexOf(nextHeading, from) : answer.length;
  const section = answer.slice(from, end === -1 ? answer.length : end);
  return section
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => line.replace(/^[-*]\s*/, ""));
};

const renderResearchCards = (
  items: RawResult[],
  source: "PubMed" | "ClinicalTrials.gov",
) => {
  const filtered = items.filter((item) => item.source === source);
  if (!filtered.length) {
    return (
      <p className="empty-hint">Insufficient evidence in provided data.</p>
    );
  }

  return (
    <div className="result-list">
      {filtered.map((item) => (
        <article key={`${source}-${item.id}`} className="result-item-card">
          <h4>{item.title}</h4>
          <p>{item.summary}</p>
          <div className="item-meta">
            <span>{item.year}</span>
            <a href={item.url} target="_blank" rel="noreferrer">
              Open source
            </a>
          </div>
        </article>
      ))}
    </div>
  );
};

export const ResultsView = ({ result }: ResultsViewProps) => {
  const overview = getSectionBody(
    result.answer,
    "1. Overview",
    "2. Key Research Insights",
  );
  const insights = getSectionBody(
    result.answer,
    "2. Key Research Insights",
    "3. Clinical Trials",
  );
  const trials = getSectionBody(
    result.answer,
    "3. Clinical Trials",
    "4. Sources",
  );

  return (
    <section className="results-section" aria-live="polite">
      <article className="result-card">
        <h2>Overview</h2>
        {overview.length ? (
          <ul>
            {overview.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        ) : (
          <p>Insufficient evidence in provided data.</p>
        )}
      </article>

      <article className="result-card">
        <h2>Research Insights</h2>
        {insights.length ? (
          <ul>
            {insights.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        ) : (
          <p className="empty-hint">
            Insights are shown from top papers below.
          </p>
        )}
        {renderResearchCards(result.rawData, "PubMed")}
      </article>

      <article className="result-card">
        <h2>Clinical Trials</h2>
        {trials.length ? (
          <ul>
            {trials.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        ) : (
          <p className="empty-hint">
            Clinical trial highlights are shown below.
          </p>
        )}
        {renderResearchCards(result.rawData, "ClinicalTrials.gov")}
      </article>

      <article className="result-card">
        <h2>Sources</h2>
        <ul className="sources-list">
          {result.sources.map((source) => (
            <li key={source.url}>
              <a href={source.url} target="_blank" rel="noreferrer">
                {source.title}
              </a>
              <span>
                {source.source} | {source.year}
              </span>
            </li>
          ))}
        </ul>
      </article>
    </section>
  );
};
