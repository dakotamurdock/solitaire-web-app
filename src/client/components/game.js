"use strict";

import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import styled from "styled-components";
import { useGameState } from "../features/game/useGameState.js";
import { Pile } from "./pile.js";
import { Modal } from "./modal.js";
import { ActionButton } from "../style/shared.js"

const CardRow = styled.div`
  position: relative;
  display: flex;
  flex-direction: row;
  flex-wrap: nowrap;
  justify-content: center;
  align-items: center;
  margin-bottom: 2em;
`;
const CardRowGap = styled.div`
  flex-grow: 2;
  display: flex;
  justify-content: center;
  align-items: center;
`;
const GameBase = styled.div`
  position: relative;
  min-height: 100vh;
  width: 100vw; 
  grid-row: 2;
  grid-column: sb / main;
`;

const ActionButtons = styled.div`
  display: flex;
  gap: 0.75rem;
  align-self: center;
`;

export const Game = ({ user }) => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { state, makeMove, undo, redo, loading, isOwner } = useGameState(id, user);
  const [src, setSrc] = useState(null);
  const [dst, setDst] = useState(null);
  const [showEndModal, setShowEndModal] = useState(false);
  const [showWinModal, setShowWinModal] = useState(false);

  // Show modals on end conditions
  useEffect(() => {
    if (state.won) setShowWinModal(true);
    else if (state.noMoves && !showEndModal) setShowEndModal(true);
  }, [state.won, state.noMoves]);

  const handleWinOk = async () => {
    try {
      await fetch(`/v1/game/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ active: false, won: true }),
      });
    } catch (e) {
      console.error(e);
    } finally {
      navigate(`/results/${id}`);
    }
  };

  const handleEndGame = async () => {
    try {
      await fetch(`/v1/game/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ active: false, won: false }),
      });
    } catch (e) {
      console.error(e);
    } finally {
      navigate(`/results/${id}`);
    }
  };

  // Trigger move when src & dst set
  useEffect(() => {
    if (src && dst) {
      makeMove(src, dst)
        .catch(err => alert(err.message))
        .finally(() => {
          setSrc(null);
          setDst(null);
        });
    }
  }, [src, dst]);

  const onClick = (ev) => {
    if (!isOwner) return;

    ev.preventDefault();
    ev.stopPropagation();
    const t = ev.target;
    const tag = t.tagName;
    if (tag === 'IMG') {
      const [suit, value] = t.id.split(":");
      const container = t.parentElement.id;
      const up = t.src.split("/").pop() !== "face_down.jpg";
      if (!src) {
        if (up) setSrc({ suit, value, container, up });
        else if (container === 'draw') {
          setSrc({ suit, value, container, up });
          setDst({ suit: null, value: null, container: 'discard', up: null });
        }
      } else {
        setDst({ suit, value, container, up });
      }
    } else {
      const container = t.id;
      const base = container.replace(/[0-9]/g, "");
      const isGameContainer = ["stack", "pile", "draw", "discard"].includes(base);
      if (isGameContainer && src) {
        setDst({ suit: null, value: null, container, up: null });
      } else if (isGameContainer && container === 'draw') {
        setSrc({ suit: null, value: null, container: 'draw', up: null });
        setDst({ suit: null, value: null, container: 'draw', up: null });
      } else {
        setSrc(null);
        setDst(null);
      }
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <GameBase onClick={onClick}>
      {showWinModal && (
        <Modal>
          <p>Congratulations, you won!</p>
          <ActionButton onClick={handleWinOk}>OK</ActionButton>
        </Modal>
      )}
      {showEndModal && (
        <Modal>
          <p>No additional moves detected.</p>
          <ActionButtons>
            <ActionButton onClick={handleEndGame}>End Game</ActionButton>
            <ActionButton onClick={() => setShowEndModal(false)}>
              Return to Game
            </ActionButton>
          </ActionButtons>
        </Modal>
      )}

      <CardRow>
        <Pile id="stack1" cards={state.stack1} spacing={0} onClick={onClick} />
        <Pile id="stack2" cards={state.stack2} spacing={0} onClick={onClick} />
        <Pile id="stack3" cards={state.stack3} spacing={0} onClick={onClick} />
        <Pile id="stack4" cards={state.stack4} spacing={0} onClick={onClick} />
        <CardRowGap>
          <ActionButtons>
            <ActionButton
              onClick={() => undo().catch(err => alert(err.message))}
              disabled={!isOwner || state.currentStateIndex <= 0}
            >
              Undo
            </ActionButton>
            <ActionButton
              onClick={() => redo().catch(err => alert(err.message))}
              disabled={!isOwner || state.currentStateIndex >= state.totalStates - 1}
            >
              Redo
            </ActionButton>
          </ActionButtons>
        </CardRowGap>
        <Pile id="draw" cards={state.draw} spacing={0} onClick={onClick} />
        <Pile id="discard" cards={state.discard} spacing={0} onClick={onClick} />
      </CardRow>
      <CardRow>
        <Pile id="pile1" cards={state.pile1} onClick={onClick} />
        <Pile id="pile2" cards={state.pile2} onClick={onClick} />
        <Pile id="pile3" cards={state.pile3} onClick={onClick} />
        <Pile id="pile4" cards={state.pile4} onClick={onClick} />
        <Pile id="pile5" cards={state.pile5} onClick={onClick} />
        <Pile id="pile6" cards={state.pile6} onClick={onClick} />
        <Pile id="pile7" cards={state.pile7} onClick={onClick} />
      </CardRow>
    </GameBase>
  );
};

Game.propTypes = {};
