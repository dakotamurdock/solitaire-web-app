"use strict";

import React from "react";
import PropTypes from "prop-types";
import { Link } from "react-router-dom";
import styled from "styled-components";
import { StyledTable } from "../style/shared.js";

const GameListWrapper = styled.div`
  margin: 2rem auto;
  max-width: 1000px;
  background: #ffffff;
  padding: 2rem;
  border-radius: 12px;
  box-shadow: 0 6px 24px rgba(0, 0, 0, 0.06);
`;

const GameHeaderBase = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.25rem;

  h4 {
    margin: 0;
    font-size: 1.2rem;
    font-weight: 600;
    color: #2f3e46;
  }

  a {
    text-decoration: none;
    color: #2f3e46;
    border: 1px solid #2f3e46;
    padding: 0.4rem 0.9rem;
    border-radius: 6px;
    font-size: 0.9rem;
    font-weight: 500;
    transition: all 0.2s ease-in-out;

    &:hover {
      background-color: #2f3e46;
      color: #fff;
    }
  }
`;

const Game = ({ game }) => {
  const date = new Date(game.start);
  const url = `/${game.active ? "game" : "results"}/${game.id}`;
  return (
    <tr>
      <td>
        <Link to={url}>{game.active ? "Active" : "Complete"}</Link>
      </td>
      <td>{date.toLocaleString()}</td>
      <td>{game.moves}</td>
      <td>{game.score}</td>
      <td>{game.game}</td>
    </tr>
  );
};

Game.propTypes = {
  game: PropTypes.object.isRequired,
};

const GameHeader = ({ count, toCreateGame }) => {
  return (
    <GameHeaderBase>
      <h4>Games ({count}):</h4>
      {toCreateGame && (
        <Link id="startLink" to="/start">
          Start new game
        </Link>
      )}
    </GameHeaderBase>
  );
};

GameHeader.propTypes = {
  count: PropTypes.number.isRequired,
  toCreateGame: PropTypes.bool.isRequired,
};

// --- Main Component ---
export const GameList = ({ games, toCreateGame }) => {
  const gameList = games.map((game, index) => (
    <Game key={index} game={game} />
  ));

  return (
    <GameListWrapper>
      <GameHeader count={games.length} toCreateGame={toCreateGame} />
      <StyledTable>
        <thead>
          <tr>
            <th>Status</th>
            <th>Start Date</th>
            <th># of Moves</th>
            <th>Score</th>
            <th>Game Type</th>
          </tr>
        </thead>
        <tbody>{gameList}</tbody>
      </StyledTable>
    </GameListWrapper>
  );
};

GameList.propTypes = {
  games: PropTypes.array.isRequired,
  toCreateGame: PropTypes.bool.isRequired,
};
