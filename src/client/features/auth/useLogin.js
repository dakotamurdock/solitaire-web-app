"use strict";

import { useState, useEffect } from "react";

export const useLogin = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  // autofocus on mount
  useEffect(() => {
    const el = document.getElementById("username");
    if (el) el.focus();
  }, []);

  // call to attempt login
  const login = async () => {
    setError("");
    try {
      const res = await fetch("/v1/session", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(`Error: ${data.error}`);
        return { success: false };
      }
      return { success: true, username: data.username };
    } catch (err) {
      setError("Network error, please try again");
      return { success: false };
    }
  };

  return {
    username,
    password,
    error,
    setUsername,
    setPassword,
    login,
  };
};
