"use strict";

import React from "react";
import { useNavigate } from "react-router-dom";
import { useRegister } from "../features/auth/useRegister.js";
import { RegisterForm } from "./registerForm.js";

export const RegisterPage = () => {
  const navigate = useNavigate();
  const {
    formData,
    error,
    notify,
    handleChange,
    handleSubmit,
    handleAccept,
  } = useRegister();

  const onAccept = () => {
    handleAccept();
    navigate("/login");
  };

  return (
    <RegisterForm
      formData={formData}
      error={error}
      notify={notify}
      onChange={handleChange}
      onSubmit={handleSubmit}
      onAccept={onAccept}
    />
  );
};
