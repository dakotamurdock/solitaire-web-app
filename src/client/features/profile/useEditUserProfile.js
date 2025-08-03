"use strict";

import { useState, useEffect } from "react";

export const useEditUserProfile = (username) => {
  const [userData, setUserData] = useState({
    first_name: "",
    last_name: "",
    city: "",
    primary_email: "",
    error: ""
  });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Fetch existing profile once
  useEffect(() => {
    setLoading(true);
    fetch(`/v1/user/${username}`)
      .then((res) => res.json())
      .then((data) => {
        setUserData({
          first_name: data.first_name,
          last_name:  data.last_name,
          city:       data.city,
          primary_email: data.primary_email,
          error:      ""
        });
      })
      .catch((err) => {
        setUserData((u) => ({ ...u, error: err.message }));
      })
      .finally(() => {
        setLoading(false);
      });
  }, [username]);

  // Track form edits
  const handleChange = (e) => {
    const { name, value } = e.target;
    setUserData((u) => ({ ...u, [name]: value, error: "" }));
  };

  // Submit updates
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch(`/v1/user/`, {
        method:  "PUT",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({
          first_name:    userData.first_name,
          last_name:     userData.last_name,
          city:          userData.city,
          primary_email: userData.primary_email
        }),
      });
      if (!res.ok) throw new Error("Failed to update profile");
      return { success: true };
    } catch (err) {
      setUserData((u) => ({ ...u, error: err.message }));
      return { success: false };
    } finally {
      setSubmitting(false);
    }
  };

  return { userData, loading, submitting, handleChange, handleSubmit };
};
