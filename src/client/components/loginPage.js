"use strict";

import React from "react";
import { useNavigate } from "react-router-dom";
import PropTypes from "prop-types";
import { useLogin } from "../features/auth/useLogin.js";
import { LoginForm } from "./loginForm.js";

export const LoginPage = ({ logIn }) => {
  const navigate = useNavigate();
  const {
    username,
    password,
    error,
    setUsername,
    setPassword,
    login,
  } = useLogin();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const result = await login();
    if (result.success) {
      logIn(result.username);
      navigate(`/profile/${result.username}`);
    }
  };

  return (
    <LoginForm
      username={username}
      password={password}
      error={error}
      onUsernameChange={(e) => setUsername(e.target.value.toLowerCase())}
      onPasswordChange={(e) => setPassword(e.target.value)}
      onSubmit={handleSubmit}
    />
  );
};

LoginPage.propTypes = {
  logIn: PropTypes.func.isRequired,
};
