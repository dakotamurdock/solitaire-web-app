"use strict";

import React from "react";
import { ErrorMessage } from "./errorMessage.js";
import { useStartGame } from "../features/game/useStartGame.js";

export const StartPage = () => {

  const error = useStartGame({
    game: "klondike",
    draw: "Draw 1",
    color: "Red",
  });

  return <ErrorMessage msg={error} />;
};
