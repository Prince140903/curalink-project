import { FormEvent, useMemo, useState } from "react";
import { HeroSearch } from "./components/HeroSearch";
import { ResultsView } from "./components/ResultsView";
import { SidebarCards } from "./components/SidebarCards";
import { submitMedicalQuery } from "./services/api";
import type { QueryResponse } from "./types";

const example = {
  disease: "Parkinson's Disease",
  query: "deep brain stimulation",
  location: "Toronto, Canada",
};

function App() {
  const [disease, setDisease] = useState("");
  const [query, setQuery] = useState("");
  const [location, setLocation] = useState("");
  const [lastDisease, setLastDisease] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  const [result, setResult] = useState<QueryResponse | null>(null);

  const canReuseDisease = useMemo(
    () => !disease.trim() && Boolean(lastDisease),
    [disease, lastDisease],
  );

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setNote("");

    const resolvedDisease = disease.trim() || lastDisease.trim();
    if (!resolvedDisease) {
      setError("Condition is required for the first query.");
      return;
    }

    if (!query.trim()) {
      setError("Research topic is required.");
      return;
    }

    if (!disease.trim() && lastDisease.trim()) {
      setNote(`Condition reused from previous search: ${lastDisease}`);
    }

    setLoading(true);
    try {
      const response = await submitMedicalQuery({
        disease: resolvedDisease,
        query: query.trim(),
        location: location.trim(),
      });
      setResult(response);
      setLastDisease(resolvedDisease);
    } catch (submitError) {
      const message =
        submitError instanceof Error
          ? submitError.message
          : "Unable to complete search.";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-shell">
      <header className="top-nav">
        <div className="brand">
          <span className="brand-icon">✚</span>
          <div>
            <strong>Curalink</strong>
            <span>Your AI Medical Research Assistant</span>
          </div>
        </div>
        <div className="nav-actions">
          <button type="button" className="ghost-btn">
            Login
          </button>
          <button type="button" className="solid-btn">
            Sign Up
          </button>
        </div>
      </header>

      <section className="hero">
        <div className="hero-content">
          <h1>Accelerate Your Medical Research</h1>
          <p>AI-powered insights in seconds</p>
        </div>

        <div className="hero-grid">
          <div className="doctor-illustration" aria-hidden="true">
            <div className="doctor-avatar">👩‍⚕️</div>
            <div className="doctor-label">Data to Discovery, Instantly.</div>
          </div>

          <HeroSearch
            disease={disease}
            query={query}
            location={location}
            loading={loading}
            note={note}
            onDiseaseChange={setDisease}
            onQueryChange={setQuery}
            onLocationChange={setLocation}
            onSubmit={handleSubmit}
          />

          <SidebarCards />
        </div>

        <div className="quick-actions">
          <button
            type="button"
            onClick={() => {
              setDisease(example.disease);
              setQuery(example.query);
              setLocation(example.location);
            }}
          >
            Find Research Papers
          </button>
          <button type="button">Explore Clinical Trials</button>
          <button type="button">Get Expert Insights</button>
        </div>
      </section>

      {error ? <div className="error-banner">{error}</div> : null}
      {result ? <ResultsView result={result} /> : null}
      {!result && !loading ? (
        <p className="empty-state">
          Submit a query to see evidence-based results.
        </p>
      ) : null}
    </div>
  );
}

export default App;
