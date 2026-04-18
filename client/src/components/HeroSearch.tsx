import { FormEvent } from "react";

interface HeroSearchProps {
  disease: string;
  query: string;
  location: string;
  loading: boolean;
  note: string;
  onDiseaseChange: (value: string) => void;
  onQueryChange: (value: string) => void;
  onLocationChange: (value: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}

export const HeroSearch = ({
  disease,
  query,
  location,
  loading,
  note,
  onDiseaseChange,
  onQueryChange,
  onLocationChange,
  onSubmit,
}: HeroSearchProps) => {
  return (
    <section className="hero-search-card">
      <form onSubmit={onSubmit}>
        <label htmlFor="condition">Condition</label>
        <input
          id="condition"
          value={disease}
          onChange={(event) => onDiseaseChange(event.target.value)}
          placeholder="e.g. Parkinson's Disease"
        />

        <label htmlFor="topic">Research Topic</label>
        <input
          id="topic"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder="e.g. Deep Brain Stimulation"
          required
        />

        <label htmlFor="location">Location (Optional)</label>
        <input
          id="location"
          value={location}
          onChange={(event) => onLocationChange(event.target.value)}
          placeholder="e.g. Toronto, Canada"
        />

        <button type="submit" disabled={loading}>
          {loading ? "Searching..." : "Search"}
        </button>
        {note ? <p className="form-note">{note}</p> : null}
      </form>
    </section>
  );
};
