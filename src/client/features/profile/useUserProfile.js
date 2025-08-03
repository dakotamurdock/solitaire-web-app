"use strict";

import { useState, useEffect } from "react";

export const useUserProfile = (username) => {
  const [profile, setProfile] = useState({
    username: "",
    first_name: "",
    last_name: "",
    city: "",
    primary_email: "",
    games: [],
    error: null
  });
  const [loading, setLoading] = useState(true);

  // get a user
  useEffect(() => {
    setLoading(true);
    fetch(`/v1/user/${username}`)
      .then(res => res.json())
      .then(data => {
        setProfile({ ...data, error: null });
      })
      .catch(err => {
        setProfile(p => ({ ...p, error: err.message }));
      })
      .finally(() => setLoading(false));
  }, [username]);

  return { profile, loading };
};
