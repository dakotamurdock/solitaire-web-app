"use strict";

import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

export const useStartGame = (config) => {
  const [error, setError] = useState("");
  const navigate = useNavigate();

  // start a new game
  useEffect(() => {
    const createGame = async () => {
      try {
        const response = await fetch("/v1/game", {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(config),
        });
        const data = await response.json();
        if (response.ok) {
          navigate(`/game/${data.id}`);
        } else {
          setError(`Error: ${data.error}`);
        }
      } catch (e) {
        setError("Network error, please try again.");
      }
    };

    createGame();
  }, [config, navigate]);

  return error;
};
