"use strict";

import { useState, useEffect } from "react";

const initialState = {
  pile1: [],
  pile2: [],
  pile3: [],
  pile4: [],
  pile5: [],
  pile6: [],
  pile7: [],
  stack1: [],
  stack2: [],
  stack3: [],
  stack4: [],
  draw: [],
  discard: [],
  won: null,
  noMoves: null,
  currentStateIndex: 0,
  totalStates: 1,
};

export const useGameState = (gameId, user) => {
  const [state, setState] = useState(initialState);
  const [loading, setLoading] = useState(true);
  const [isOwner, setIsOwner] = useState(false);

  // determine if game viewer is the owner
  useEffect(() => {
    const fetchGame = async () => {
      setLoading(true);
      const response = await fetch(`/v1/game/${gameId}`);
      const data = await response.json();

      setIsOwner(data.owner === user.id);

      setState({
        ...data,
        isOwner,
      });

      setLoading(false);
    };
    fetchGame();
  }, [gameId, user]);

  // make a solitaire move
  const makeMove = async (src, dst) => {
    const move = {
      cards: [
        { suit: src.suit, value: src.value },
        { suit: dst.suit, value: dst.value },
      ],
      src: src.container,
      dst: dst.container,
    };

    const response = await fetch(`/v1/game/${gameId}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ requestedMove: move }),
    });
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || 'Move failed');
    }
    setState({
      ...data.state,
      currentStateIndex: data.currentStateIndex,
      totalStates: data.totalStates,
    });
  };

  // undo a solitaire move
  const undo = async () => {
    if (state.currentStateIndex <= 0) return;
    const resp = await fetch(`/v1/game/${gameId}/undo`, { method: "PUT" });
    const data = await resp.json();
    if (!resp.ok) throw new Error(data.error || "Undo failed");
    setState({
      ...data.state,
      currentStateIndex: data.currentStateIndex,
      totalStates: data.totalStates,
    });
  };

  // redo a solitaire move
  const redo = async () => {
    if (state.currentStateIndex >= state.totalStates - 1) return;
    const resp = await fetch(`/v1/game/${gameId}/redo`, { method: "PUT" });
    const data = await resp.json();
    if (!resp.ok) throw new Error(data.error || "Redo failed");
    setState({
      ...data.state,
      currentStateIndex: data.currentStateIndex,
      totalStates: data.totalStates,
    });
  };

  return { state, makeMove, undo, redo, loading, isOwner };
};
