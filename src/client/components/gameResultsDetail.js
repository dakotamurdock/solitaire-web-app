"use strict";

import React from 'react';
import PropTypes from 'prop-types';
import { InfoGrid, Label, Value } from '../style/shared.js';

export const GameResultsDetail = ({
    duration,
    moves,
    score,
    cards_remaining,
    active,
}) => {
    const numMoves = Array.isArray(moves) ? moves.length : moves;

    return (
        <InfoGrid>
            <Label>Duration:</Label>
            <Value>{duration}</Value>

            <Label>Number of Moves:</Label>
            <Value>{numMoves}</Value>

            <Label>Points:</Label>
            <Value>{score}</Value>

            <Label>Cards Remaining:</Label>
            <Value>{cards_remaining}</Value>

            <Label>Able to Move:</Label>
            <Value>{active ? "True" : "False"}</Value>
        </InfoGrid>
    );
};

GameResultsDetail.propTypes = {
    duration: PropTypes.string.isRequired,
    moves: PropTypes.oneOfType([PropTypes.number, PropTypes.array]).isRequired,
    score: PropTypes.number.isRequired,
    cards_remaining: PropTypes.number.isRequired,
    active: PropTypes.bool.isRequired,
};
