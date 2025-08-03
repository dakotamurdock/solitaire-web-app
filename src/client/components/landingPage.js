"use strict";

import React from "react";
import styled from "styled-components";
import { SearchBar } from "./searchBar.js";
import { UserList } from "./userList.js";
import { useSearch } from "../features/landing/useSearch.js";
import {
  CenteredCard,
  FormCard,
} from "../style/shared.js";

const Title = styled.h1`
  font-size: 2.5rem;
  margin-bottom: 2rem;
  text-align: center;
`;

const NoResults = styled.p`
  font-style: italic;
  color: #666;
  text-align: center;
`;

export const LandingPage = () => {
  const { results, error, hasSearched, search } = useSearch();

  return (
    <CenteredCard>
      <FormCard style={{ width: "100%", maxWidth: "960px" }}>
        <Title>Welcome!</Title>

        <SearchBar onSearch={search} />

        {hasSearched && error && <NoResults>{error}</NoResults>}
        {hasSearched && !error && results.length === 0 && (
          <NoResults>No users found.</NoResults>
        )}
        {hasSearched && results.length > 0 && (
          <UserList results={results} />
        )}
      </FormCard>
    </CenteredCard>
  );
};
