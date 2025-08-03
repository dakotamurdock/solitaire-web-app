"use strict";

import React from "react";
import PropTypes from "prop-types";
import { ErrorMessage } from "./errorMessage.js";
import { Modal } from "./modal.js"
import {
  FormBase,
  FormLabel,
  FormInput,
  FormButton,
  FormCard,
  CenteredCard
} from "../style/shared.js";

export const RegisterForm = ({
  formData,
  error,
  notify,
  onChange,
  onSubmit,
  onAccept,
}) => (
  <CenteredCard>
    <FormCard>

      {notify && (
        <Modal onClose={onAccept}>
          <p>{notify}</p>
        </Modal>
      )}
      <ErrorMessage msg={error} />
      <FormBase onSubmit={onSubmit}>
        <FormLabel htmlFor="username">Username:</FormLabel>
        <FormInput
          id="username"
          name="username"
          placeholder="Username"
          value={formData.username}
          onChange={onChange}
        />

        <FormLabel htmlFor="first_name">First Name:</FormLabel>
        <FormInput
          id="first_name"
          name="first_name"
          placeholder="First Name"
          value={formData.first_name}
          onChange={onChange}
        />

        <FormLabel htmlFor="last_name">Last Name:</FormLabel>
        <FormInput
          id="last_name"
          name="last_name"
          placeholder="Last Name"
          value={formData.last_name}
          onChange={onChange}
        />

        <FormLabel htmlFor="city">City:</FormLabel>
        <FormInput
          id="city"
          name="city"
          placeholder="City"
          value={formData.city}
          onChange={onChange}
        />

        <FormLabel htmlFor="primary_email">Email:</FormLabel>
        <FormInput
          id="primary_email"
          name="primary_email"
          type="email"
          placeholder="Email Address"
          value={formData.primary_email}
          onChange={onChange}
        />

        <FormLabel htmlFor="password">Password:</FormLabel>
        <FormInput
          id="password"
          name="password"
          type="password"
          placeholder="Password"
          value={formData.password}
          onChange={onChange}
        />

        <div />
        <FormButton type="submit" id="submitBtn">
          Register
        </FormButton>
      </FormBase>

    </FormCard>
  </CenteredCard>
);

RegisterForm.propTypes = {
  formData: PropTypes.shape({
    username: PropTypes.string,
    first_name: PropTypes.string,
    last_name: PropTypes.string,
    city: PropTypes.string,
    primary_email: PropTypes.string,
    password: PropTypes.string,
  }).isRequired,
  error: PropTypes.string,
  notify: PropTypes.string,
  onChange: PropTypes.func.isRequired,
  onSubmit: PropTypes.func.isRequired,
  onAccept: PropTypes.func.isRequired,
};
