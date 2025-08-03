"use strict";

import React from "react";
import PropTypes from "prop-types";
import { ErrorMessage } from "./errorMessage.js";
import {
  FormBase,
  FormLabel,
  FormInput,
  FormButton,
  FormCard,
  CenteredCard
} from "../style/shared.js";

export const LoginForm = ({
  username,
  password,
  error,
  onUsernameChange,
  onPasswordChange,
  onSubmit,
}) => (
  <CenteredCard>
    <FormCard>

      <ErrorMessage msg={error} />
      <FormBase onSubmit={onSubmit}>
        <FormLabel htmlFor="username">Username:</FormLabel>
        <FormInput
          id="username"
          name="username"
          type="text"
          placeholder="Username"
          value={username}
          onChange={onUsernameChange}
        />

        <FormLabel htmlFor="password">Password:</FormLabel>
        <FormInput
          id="password"
          name="password"
          type="password"
          placeholder="Password"
          value={password}
          onChange={onPasswordChange}
        />

        <div />
        <FormButton type="submit" id="submitBtn">
          Login
        </FormButton>
      </FormBase>

    </FormCard>
  </CenteredCard>
);

LoginForm.propTypes = {
  username: PropTypes.string.isRequired,
  password: PropTypes.string.isRequired,
  error: PropTypes.string,
  onUsernameChange: PropTypes.func.isRequired,
  onPasswordChange: PropTypes.func.isRequired,
  onSubmit: PropTypes.func.isRequired,
};
