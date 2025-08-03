"use strict";

import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

export const useLogout = (logOut) => {
  const navigate = useNavigate();

  // call to logout
  useEffect(() => {
    logOut();
    navigate("/login", { replace: true });
  }, [logOut, navigate]);
};
