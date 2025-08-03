"use strict";

import React, { useState } from "react";
import styled from "styled-components";

const SearchForm = styled.form`
  display: flex;
  margin-bottom: 2rem;
`;

const SearchInput = styled.input`
  flex: 1;
  padding: 0.75rem 1rem;
  font-size: 1rem;
  border: 1px solid #ccc;
  border-radius: 4px 0 0 4px;
  &:focus {
    outline: none;
    border-color: #52796f;
  }
`;

const SearchButton = styled.button`
  padding: 0.75rem 1.5rem;
  font-size: 1rem;
  background-color: #52796f;
  color: white;
  border: none;
  border-radius: 0 4px 4px 0;
  cursor: pointer;
  &:hover {
    background-color: #354f52;
  }
`;

export const SearchBar = ({ onSearch }) => {
  const [q, setQ] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (q.trim()) onSearch(q.trim());
  };

  return (
    <SearchForm onSubmit={handleSubmit}>
      <SearchInput
        type="text"
        placeholder="Search users…"
        value={q}
        onChange={(e) => setQ(e.target.value)}
      />
      <SearchButton type="submit">Search</SearchButton>
    </SearchForm>
  );
};
