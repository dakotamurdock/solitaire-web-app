"use strict";

import { useState } from "react";

export function useSearch() {
  const [results, setResults] = useState([]);
  const [error, setError]     = useState("");
  const [hasSearched, setHasSearched] = useState(false);

  // search for a user
  const search = async (q) => {
    setHasSearched(true);
    setError("");
    try {
      const res = await fetch(`/v1/users?q=${encodeURIComponent(q)}`);
      if (!res.ok) throw new Error(`Status ${res.status}`);
      setResults(await res.json());
    } catch (e) {
      setError(e.message);
    }
  };

  return { results, error, hasSearched, search };
}
