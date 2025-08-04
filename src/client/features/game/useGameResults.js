"use strict";

import { useState, useEffect } from "react";

export const useGameResults = (id) => {
    const [game, setGame] = useState({ start: 0, score: 0, cards_remaining: 0, active: true, moves: [], duration: '' });
    const [error, setError] = useState('');

    // Fetch game results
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

    return { game, error };
}
