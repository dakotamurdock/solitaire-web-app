"use strict";

import { useState, useEffect } from "react";
import { validUsername, validPassword } from "../../../shared/index.js";

export const useRegister = () => {
  const [formData, setFormData] = useState({
    username: "",
    first_name: "",
    last_name: "",
    city: "",
    primary_email: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [notify, setNotify] = useState("");

  // autofocus on mount
  useEffect(() => {
    const el = document.getElementById("username");
    if (el) el.focus();
  }, []);

  // validate username and password while typing
  const handleChange = (e) => {
    const { name, value } = e.target;
    setError("");
    setFormData((prev) => ({ ...prev, [name]: value }));

    if (name === "username") {
      const invalid = validUsername(value);
      if (invalid) setError(`Error: ${invalid.error}`);
    } else if (name === "password") {
      const invalid = validPassword(value);
      if (invalid) setError(`Error: ${invalid.error}`);
    }
  };

  // register new user
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (error) return;

    try {
      const res = await fetch("/v1/user", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        setNotify(`${formData.username} registered. You will now need to log in.`);
      } else {
        const err = await res.json();
        setError(err.error);
      }
    } catch (err) {
      setError("Network error, please try again");
    }
  };

  const handleAccept = () => setNotify("");

  return { formData, error, notify, handleChange, handleSubmit, handleAccept };
};
