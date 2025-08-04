"use strict";

import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import styled from 'styled-components';
import { ErrorMessage } from './errorMessage.js';
import { useGameResults } from "../features/game/useGameResults.js";
import { GameResultsDetail } from './gameResultsDetail.js';
import { MovesList } from './movesList.js';

const Container = styled.div`
  grid-area: main;
  display: flex;
  flex-direction: column;
  justify-content: center;
`;

export const ResultsPage = () => {
    
    const { id } = useParams();
    const { game, error } = useGameResults(id);

    return (
        <Container>
            <ErrorMessage msg={error} hide={!error} />
            <h4>Game Detail</h4>
            <GameResultsDetail {...game} />
            <MovesList moves={game.moves} start={game.start} />
        </Container>
    );
};

ResultsPage.propTypes = {};
