"use strict";

import React from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';

const Table = styled.table`
  margin: 1em;
  width: 90%;
  border: 1px solid black;
  text-align: center;
  th, td { padding: 0.5em; }
`;

// Capitalize a word
const capitalize = (s) => s.charAt(0).toUpperCase() + s.slice(1);

// Format container names
const formatContainer = (container) => {
    if (container.startsWith('pile')) {
        return 'Pile ' + container.slice(4);
    }
    if (container.startsWith('stack')) {
        return 'Stack ' + container.slice(5);
    }
    return capitalize(container);
};

// Build human-readable move description
const getDetail = (move) => {
    // Filter out placeholder null cards
    const cards = move.cards.filter(c => c.value && c.suit);

    // Recycle waste
    if (move.src === 'draw' && move.dst === 'draw') {
        return 'Recycled Waste to Draw';
    }

    // Draw action
    if (move.src === 'draw' && move.dst === 'discard' && cards.length >= 1) {
        const c = cards[0];
        return `Drew ${c.value} of ${capitalize(c.suit)}`;
    }

    // Two-card move
    if (cards.length >= 2) {
        const [srcCard, dstCard] = cards;
        const srcDesc = `${srcCard.value} of ${capitalize(srcCard.suit)}`;
        const dstDesc = `${dstCard.value} of ${capitalize(dstCard.suit)}`;
        const srcLabel = formatContainer(move.src);
        const dstLabel = formatContainer(move.dst);
        return `Moved ${srcDesc} from ${srcLabel} to ${dstDesc} in ${dstLabel}`;
    }

    // Single-card fallback
    if (cards.length === 1) {
        const c = cards[0];
        const desc = `${c.value} of ${capitalize(c.suit)}`;
        const srcLabel = formatContainer(move.src);
        const dstLabel = formatContainer(move.dst);
        return `Moved ${desc} from ${srcLabel} to ${dstLabel}`;
    }

    return '';
};

// Single row component
const MoveRow = ({ id, seconds, detail }) => (
    <tr>
        <td>{id}</td>
        <td>{seconds} s</td>
        <td>{detail}</td>
    </tr>
);

MoveRow.propTypes = {
    id: PropTypes.number.isRequired,
    seconds: PropTypes.number.isRequired,
    detail: PropTypes.string.isRequired,
};

// MovesList component
export const MovesList = ({ moves, start }) => {
    if (!Array.isArray(moves) || moves.length === 0) {
        return <p>No Moves</p>;
    }

    return (
        <Table>
            <thead>
                <tr>
                    <th>Id</th>
                    <th>Duration</th>
                    <th>Move Details</th>
                </tr>
            </thead>
            <tbody>
                {moves.map((m, i) => {
                    const currentTs = new Date(m.date).getTime();
                    const prevTs = i === 0
                        ? new Date(start).getTime()
                        : new Date(moves[i - 1].date).getTime();
                    const seconds = Math.floor((currentTs - prevTs) / 1000);
                    const detail = getDetail(m);
                    return (
                        <MoveRow
                            key={i}
                            id={i + 1}
                            seconds={seconds}
                            detail={detail}
                        />
                    );
                })}
            </tbody>
        </Table>
    );
};

MovesList.propTypes = {
    moves: PropTypes.arrayOf(
        PropTypes.shape({
            date: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
            cards: PropTypes.arrayOf(
                PropTypes.shape({ suit: PropTypes.string, value: PropTypes.string })
            ).isRequired,
            src: PropTypes.string.isRequired,
            dst: PropTypes.string.isRequired,
        })
    ).isRequired,
    start: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
};
