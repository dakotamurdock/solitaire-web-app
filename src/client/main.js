/* Copyright G. Hemingway, @2022 - All rights reserved */
"use strict";

import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import styled from "styled-components";
import { createGlobalStyle } from "styled-components";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

import { Header } from "./components/header.js";
import { LandingPage } from "./components/landingPage.js";
import { LoginPage } from "./components/loginPage.js";
import { LogoutPage } from "./components/logoutPage.js";
import { RegisterPage } from "./components/registerPage.js";
import { ProfilePage } from "./components/profilePage.js";
import { EditProfilePage } from "./components/editProfilePage.js";
import { StartPage } from "./components/startPage.js";
import { ResultsPage } from "./components/resultsPage.js";
import { Game } from "./components/game.js";

const defaultUser = {
  username: "",
  first_name: "",
  last_name: "",
  primary_email: "",
  city: "",
  games: [],
};

const GlobalStyle = createGlobalStyle`
  * {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
  }
  body {
    font-family: sans-serif;
  }
`;

const GridBase = styled.div`
  display: grid;
  grid-template-columns: 1fr;
  grid-template-rows: auto auto auto;
  grid-template-areas:
    "hd"
    "main"
    "ft";

  @media (min-width: 500px) {
    grid-template-columns: 40px 50px 1fr 50px 40px;
    grid-template-rows: auto auto auto;
    grid-template-areas:
      "hd hd hd hd hd"
      "sb sb main main main"
      "ft ft ft ft ft";
  }
`;

/***
 *
 * @param user
 * @param children
 * @returns {JSX.Element|*}
 * @constructor
 */
const ReqUser = ({ user, children }) =>
  !user || user.username === "" ? (
    <Navigate to={"/login"} replace={true} />
  ) : (
    children
  );

/***
 *
 * @param loggedIn
 * @param username
 * @returns {JSX.Element}
 * @constructor
 */
const CheckRegister = ({ loggedIn, username }) =>
  loggedIn ? (
    <Navigate to={`/profile/${username}`} replace={true} />
  ) : (
    <RegisterPage />
  );

/***
 * Main application entry point
 * @returns {JSX.Element}
 * @constructor
 */
const MyApp = () => {
  // If the user has logged in, grab info from sessionStorage
  const data = localStorage.getItem("user");
  let [state, setState] = useState(data ? JSON.parse(data) : defaultUser);
  if (state === null) {
    state = defaultUser;
  }

  // Helper to check if the user is logged in or not
  const loggedIn = () => {
    return state.username && state.primary_email;
  };

  // Helper to manage what happens when the user logs in
  const logIn = async (username) => {
    const response = await fetch(`/v1/user/${username}`);
    const user = await response.json();
    localStorage.setItem("user", JSON.stringify(user));
    setState(user);
  };

  // Helper for when a user logs out
  const logOut = () => {
    // Wipe localStorage
    localStorage.removeItem("user");
    // Reset user state
    setState(defaultUser);
  };

  return (
    <BrowserRouter>
      <GridBase>
        <GlobalStyle />
        <Header user={state.username} email={state.primary_email} />
        <Routes>
          <Route exact path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage logIn={logIn} />} />
          <Route path="/logout" element={<LogoutPage logOut={logOut} />} />
          <Route
            path="/register"
            element={
              <CheckRegister loggedIn={loggedIn()} username={state.username} />
            }
          />
          <Route
            path="/profile/:username"
            element={<ProfilePage currentUser={state.username} />}
          />
          <Route
            path="/profile/:username/edit"
            element={<EditProfilePage currentUser={state.username} />}
          />
          <Route
            path="/start"
            element={
              <ReqUser user={state}>
                <StartPage />
              </ReqUser>
            }
          />
          <Route path="/game/:id" element={<Game user={state} />} />
          <Route path="/results/:id" element={<ResultsPage user={state} />} />
        </Routes>
      </GridBase>
    </BrowserRouter>
  );
};

const root = createRoot(document.getElementById("mainDiv"));
root.render(<MyApp />);
