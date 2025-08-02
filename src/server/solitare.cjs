/* Copyright G. Hemingway, @2022 - All rights reserved */
"use strict";

// define order in which cards can be stacked
const VALUE_ORDER = {
  ace: 1, "2": 2, "3": 3, "4": 4, "5": 5,
  "6": 6, "7": 7, "8": 8, "9": 9, "10": 10,
  jack: 11, queen: 12, king: 13,
};

// categorize colors of suits
const SUIT_COLORS = {
  spades: "black", clubs: "black",
  hearts: "red", diamonds: "red",
};

const shuffleCards = (includeJokers = false) => {
  /* Return an array of 52 cards (if jokers is false, 54 otherwise). Carefully follow the instructions in the README */
  let cards = [];
  ["spades", "clubs", "hearts", "diamonds"].forEach((suit) => {
    ["ace", 2, 3, 4, 5, 6, 7, 8, 9, 10, "jack", "queen", "king"].forEach(
      (value) => {
        cards.push({ suit: suit, value: value });
      }
    );
  });
  // Add in jokers here
  if (includeJokers) {
    /*...*/
  }
  // Now shuffle
  let deck = [];
  while (cards.length > 0) {
    // Find a random number between 0 and cards.length - 1
    const index = Math.floor(Math.random() * cards.length);
    deck.push(cards[index]);
    cards.splice(index, 1);
  }
  return deck;
};

const initialState = () => {
  /* Use the above function.  Generate and return an initial state for a game */
  let state = {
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
    noMoves: false
  };

  // Get the shuffled deck and distribute it to the players
  const deck = shuffleCards(false);
  // Setup the piles
  for (let i = 1; i <= 7; ++i) {
    let card = deck.splice(0, 1)[0];
    card.up = true;
    state[`pile${i}`].push(card);
    for (let j = i + 1; j <= 7; ++j) {
      card = deck.splice(0, 1)[0];
      card.up = false;
      state[`pile${j}`].push(card);
    }
  }
  // Finally, get the draw right
  state.draw = deck.map((card) => {
    card.up = false;
    return card;
  });
  return state;
};

const filterGameForProfile = (game) => ({
  active: game.active,
  score: game.score,
  won: game.won,
  id: game._id,
  game: "klondike",
  start: game.start,
  state: game.state,
  moves: game.moves,
  winner: game.winner,
});

const filterMoveForResults = (move) => ({
  ...move,
});

const validateMove = async (currentState, requestedMove) => {
  // validate requested moves and update state if valid

  const srcCard = requestedMove.cards[0]
  const srcContainer = requestedMove.src
  const dstCard = requestedMove.cards[1]
  const dstContainer = requestedMove.dst

  // when a card has been moved away revealing a face down card, flip it
  const flipNewTopCard = (pile) => {
    const newTop = pile[pile.length - 1];
    if (newTop) newTop.up = true;
  };

  // move a single card from one location to another
  const moveSingleCard = () => {
    currentState[srcContainer].pop();
    flipNewTopCard(currentState[srcContainer]);
    currentState[dstContainer].push({ ...srcCard, up: true });
  };

  // move a stack of cards from one location to another
  const moveCardStack = () => {
    const srcPile = currentState[srcContainer];
    const startIndex = srcPile.findIndex(
      (card) => card.suit === srcCard.suit && card.value === srcCard.value && card.up
    );
    const movingCards = srcPile.slice(startIndex);
    currentState[srcContainer] = srcPile.slice(0, startIndex);
    flipNewTopCard(currentState[srcContainer]);
    currentState[dstContainer].push(...movingCards);
  };

  // check if hitting the draw pile
  if (srcContainer === 'draw') {
    let currentDrawState = currentState.draw
    let currentDiscardState = currentState.discard

    if (currentDrawState.length > 0) {
      // draw pile is not empty

      currentDrawState.pop();
      currentDiscardState.push({ suit: srcCard.suit, value: srcCard.value, up: true });

      return currentState

    } else if (
      currentDrawState.length === 0 && currentDiscardState.length > 0
    ) {
      // draw pile is empty but discard is not, recycle the discard pile

      const recycled = currentDiscardState.map(card => ({
        ...card,
        up: false,
      }));

      currentState.draw = recycled.reverse();
      currentState.discard = [];

      return currentState;
    } else {
      throw new Error("Cannot draw from empty draw and discard piles");
    }
  }

  // check if attempting to move to a stack/foundation
  else if (/stack\d+/.test(dstContainer)) {
    const currentStackState = currentState[dstContainer];

    if (currentStackState.length === 0 && srcCard.value === 'ace') {
      // moving to empty foundating stack

      moveSingleCard();
      return currentState;

    } else if (
      currentStackState.length > 0
      && srcCard.suit === dstCard.suit
      && VALUE_ORDER[srcCard.value] === VALUE_ORDER[dstCard.value] + 1
    ) {
      // moving to foundation stack containing cards

      moveSingleCard();
      return currentState;

    } else {
      throw new Error("Invalid move to foundation stack");
    }
  }

  // check if moving to tableau piles
  else if (/pile\d+/.test(dstContainer)) {
    if (
      currentState[dstContainer].length === 0
      && srcCard.value === 'king'
    ) {
      // move a king to an empty pile (and rest of stack if exists)

      moveCardStack();

      return currentState;

    } else if (
      SUIT_COLORS[srcCard.suit] !== SUIT_COLORS[dstCard.suit]
      && VALUE_ORDER[srcCard.value] === VALUE_ORDER[dstCard.value] - 1
    ) {
      // move a stack of cards under another card

      moveCardStack();

      return currentState;

    } else {
      throw new Error("Invalid move to tableau pile");
    }
  }

  else {
    throw new Error("Invalid move")
  }

};

const checkWin = (state) => {
  // WIN: every foundation stack has a King on top

  const allKings = [1, 2, 3, 4].every(i => {
    const stack = state[`stack${i}`];
    const top = stack[stack.length - 1];
    return top && top.value === "king";
  });
  if (allKings) {
    return true;
  } else {
    return false;
  }

};

const checkStalemate = (state) => {

  // helper: can card go onto any foundation stack?
  const cardToStack = card => {
    for (let i = 1; i <= 4; i++) {
      const stack = state[`stack${i}`];
      if (stack.length === 0) {
        if (card.value === "ace") return true;
      } else {
        const top = stack[stack.length - 1];
        if (
          card.suit === top.suit &&
          VALUE_ORDER[card.value] === VALUE_ORDER[top.value] + 1
        ) {
          return true;
        }
      }
    }
    return false;
  };

  // helper: can card go onto any tableau pile?
  const cardToPile = (card, srcPileName) => {
    for (let i = 1; i <= 7; i++) {
      const pileName = `pile${i}`;
      if (pileName === srcPileName) continue;
      const pile = state[pileName];
      if (pile.length === 0) {
        if (card.value === "king") return true;
      } else {
        const top = pile[pile.length - 1];
        if (
          SUIT_COLORS[card.suit] !== SUIT_COLORS[top.suit] &&
          VALUE_ORDER[card.value] === VALUE_ORDER[top.value] - 1
        ) {
          return true;
        }
      }
    }
    return false;
  };

  // Check for Pile → Foundation moves
  for (let i = 1; i <= 7; i++) {
    const pileName = `pile${i}`;
    const pile = state[pileName];
    if (!pile.length) continue;
    const top = pile[pile.length - 1];
    if (top.up && cardToStack(top)) {
      console.log(`Move ${top.value} to stack ${i}`)
      return false; // move exists
    }
  }

  // // Check for Pile moves that reveal a face-down card
  // for (let i = 1; i <= 7; i++) {
  //   const pileName = `pile${i}`;
  //   const pile = state[pileName];
  //   // find first face-up index
  //   const firstUp = pile.findIndex(c => c.up);
  //   if (firstUp > 0) {
  //     const card = pile[firstUp];
  //     if (cardToPile(card, pileName)) {
  //       console.log(`Move ${card.value} in pile ${i}`)
  //       return false; // move exists
  //     }
  //   }
  // }
  // Check for tableau moves that either reveal a face-down card or place a King into an empty pile
  for (let i = 1; i <= 7; i++) {
    const srcPileName = `pile${i}`;
    const srcPile     = state[srcPileName];
    if (!srcPile.length) continue;

    // where the face-up stack begins
    const firstUpIndex = srcPile.findIndex((c) => c.up);
    if (firstUpIndex === -1) continue;

    // the stack we'd move
    const movingStack = srcPile.slice(firstUpIndex);
    const movingCard  = movingStack[0];

    for (let j = 1; j <= 7; j++) {
      const dstPileName = `pile${j}`;
      if (dstPileName === srcPileName) continue;
      const dstPile = state[dstPileName];

      // a) Is it even legal?
      let legal = false;
      if (dstPile.length === 0) {
        legal = movingCard.value === "king";
      } else {
        const dstTop = dstPile[dstPile.length - 1];
        legal =
          SUIT_COLORS[movingCard.suit] !== SUIT_COLORS[dstTop.suit] &&
          VALUE_ORDER[movingCard.value] === VALUE_ORDER[dstTop.value] - 1;
      }
      if (!legal) continue;

      // b) Beneficial criteria:
      const moveWouldReveal = firstUpIndex > 0;
      const moveWouldEmpty  = firstUpIndex + movingStack.length === srcPile.length;
      // only allow emptying if it's _not_ a King move:
      const allowEmpty      = moveWouldEmpty && movingCard.value !== "king";

      if (moveWouldReveal || allowEmpty) {
        console.log(
          `Move ${movingCard.value} from ${srcPileName} to ${dstPileName}` +
          (moveWouldReveal
            ? " (reveals facedown)"
            : " (empties pile)") 
        );
        return false;
      }
    }
  }

  // // Check for Discard → Foundation moves
  // const disc = state.discard;
  // if (disc.length) {
  //   const top = disc[disc.length - 1];
  //   if (cardToStack(top)) {
  //     console.log(`Move ${top.value} in discard to stack ${i}`)
  //     return false; // move exists
  //   }
  // }
  // Check for Discard and Draw → Foundation moves
  // Check for Discard and Draw → Foundation or Tableau moves
  // Check for Discard and Draw → Foundation or Tableau moves
  const sources = [
    { name: "discard", cards: state.discard },
    { name: "draw", cards: state.draw },
  ];

  for (const { name, cards } of sources) {
    for (const card of cards) {
      if (cardToStack(card)) {
        console.log(`Move ${card.value} from ${name} to foundation`);
        return false;
      }
      if (cardToPile(card, name)) {
        console.log(`Move ${card.value} from ${name} to tableau`);
        return false;
      }
    }
  }

  // no moves and not won => game over by stalemate
  return true;
};

module.exports = {
  shuffleCards: shuffleCards,
  initialState: initialState,
  filterGameForProfile: filterGameForProfile,
  filterMoveForResults: filterMoveForResults,
  validateMove: validateMove,
  checkWin: checkWin,
  checkStalemate: checkStalemate
};
