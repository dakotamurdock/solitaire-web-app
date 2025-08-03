"use strict";

import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import styled from 'styled-components';
import { ErrorMessage } from './errorMessage.js';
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
    const [game, setGame] = useState({ start: 0, score: 0, cards_remaining: 0, active: true, moves: [] });
    const [error, setError] = useState('');

    useEffect(() => {
        async function load() {
            try {
                const res = await fetch(`/v1/game/${id}?moves=`);
                if (!res.ok) throw new Error(`Status ${res.status}`);
                const data = await res.json();
                setGame(data);
            } catch (e) {
                setError(e.message);
            }
        }
        load();
    }, [id]);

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
