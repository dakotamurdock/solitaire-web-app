/* Copyright G. Hemingway, @2022 - All rights reserved */
"use strict";

const Joi = require("joi");
const {
  initialState,
  shuffleCards,
  filterGameForProfile,
  validateMove,
  checkWin,
  checkStalemate
} = require("../../solitare.cjs");

module.exports = (app) => {
  /**
   * Create a new game
   *
   * @param {req.body.game} Type of game to be played
   * @param {req.body.color} Color of cards
   * @param {req.body.draw} Number of cards to draw
   * @return {201 with { id: ID of new game }}
   */
  app.post("/v1/game", async (req, res) => {
    if (!req.session.user)
      return res.status(401).send({ error: "unauthorized" });

    // Schema for user info validation
    const schema = Joi.object({
      game: Joi.string().lowercase().required(),
      color: Joi.string().lowercase().required(),
      draw: Joi.any(),
    });
    // Validate user input
    try {
      const data = await schema.validateAsync(req.body, { stripUnknown: true });
      // Set up the new game
      let newGame = {
        owner: req.session.user._id,
        active: true,
        cards_remaining: 52,
        color: data.color,
        game: data.game,
        score: 0,
        start: Date.now(),
        winner: "",
        state: null,
        stateHistory: [],
        currentStateIndex: 0,
      };
      switch (data.draw) {
        case "Draw 1":
          newGame.drawCount = 1;
          break;
        default:
          newGame.drawCount = 1;
      }
      // Generate a new initial game state
      newGame.state = initialState();
      newGame.stateHistory.push(newGame.state)
      let game = new app.models.Game(newGame);
      try {
        await game.save();
        const query = { $push: { games: game._id } };
        // Save game to user's document too
        await app.models.User.findByIdAndUpdate(req.session.user._id, query);
        res.status(201).send({ id: game._id });
      } catch (err) {
        console.log(`Game.create save failure: ${err}`);
        res.status(400).send({ error: "failure creating game" });
        // TODO: Much more error management needs to happen here
      }
    } catch (err) {
      console.log(err);
      const message = err.details[0].message;
      console.log(`Game.create validation failure: ${message}`);
      res.status(400).send({ error: message });
    }
  });

  /**
   * Fetch game information
   *
   * @param (req.params.id} Id of game to fetch
   * @return {200} Game information
   */
  app.get("/v1/game/:id", async (req, res) => {
    try {
      let game = await app.models.Game.findById(req.params.id);
      console.log(game);
      if (!game) {
        res.status(404).send({ error: `unknown game: ${req.params.id}` });
      } else {
        const state = game.state.toJSON();
        let results = filterGameForProfile(game);

        results.owner = game.owner.toString();

        const gameStart = game.start instanceof Date
          ? game.start.getTime()
          : new Date(game.start).getTime();

        const gameEnd = game.end instanceof Date
          ? game.end.getTime()
          : game.end
            ? new Date(game.end).getTime()
            : Date.now();

        const rawSec = Math.floor((gameEnd - gameStart) / 1000);
        const days = Math.floor(rawSec / 86400);
        const hours = Math.floor((rawSec % 86400) / 3600);
        const minutes = Math.floor((rawSec % 3600) / 60);
        const seconds = rawSec % 60;
        results.duration = `${days}d ${hours}h ${minutes}m ${seconds}s`;

        results.start = gameStart;
        results.cards_remaining =
          52 -
          (state.stack1.length +
            state.stack2.length +
            state.stack3.length +
            state.stack4.length);
        // Do we need to grab the moves
        if ('moves' in req.query) {
          const moves = await app.models.Move.find({ game: game._id });
          const filterMoveForResults = (move) => {
            // turn the doc into plain JS with all fields
            const obj = move.toObject();
            // (optional) rename _id → id for your UI
            obj.id = obj._id.toString();
            return obj;
          };
          state.moves = moves.map(filterMoveForResults);
        }
        
        res.status(200).send(Object.assign({}, results, state));
      }
    } catch (err) {
      console.log(`Game.get failure: ${err}`);
      res.status(404).send({ error: `unknown game: ${req.params.id}` });
    }
  });

  app.put("/v1/game/:id", async (req, res) => {
    // must be logged in
    if (!req.session.user) {
      return res.status(401).send({ error: "unauthorized" });
    }

    const schema = Joi.object({
      active: Joi.boolean().required(),
      won: Joi.boolean().required()
    });

    try {

      // validate request schema
      const data = await schema.validateAsync(req.body, { stripUnknown: true });

      // try to fetch game from db
      const game = await app.models.Game.findById(req.params.id);

      // game must exist
      if (!game) {
        res.status(404).send({ error: `unknown game: ${req.params.id}` });
      }

      // current user must be owner of game
      if (req.session.user._id.toString() !== game.owner.toString()) {
        return res.status(401).send({ error: "unauthorized" });
      }

      game.won = data.won;
      game.active = data.active;
      if (!game.active && !game.end) {
        game.end = Date.now();
      }

      await game.save();

      return res.status(200).send(game);

    } catch (err) {

      console.log(`Game.put failure: ${err}`);

      if (err.name === "ValidationError" || err.isJoi) {
        return res.status(400).send({ error: err.message });
      }

      return res.status(500).send({ error: "internal server error" });

    }

  });

  app.post("/v1/game/:id", async (req, res) => {

    // must be logged in
    if (!req.session.user) {
      return res.status(401).send({ error: "unauthorized" });
    }

    // Move-specific card schema (up not required)
    const moveCardSchema = Joi.object({
      suit: Joi.string().valid('hearts', 'diamonds', 'clubs', 'spades', null).required(),
      value: Joi.string().valid(
        'ace', '2', '3', '4', '5', '6', '7', '8', '9', '10',
        'jack', 'queen', 'king', null
      ).required()
    });

    // requestedMove schema
    const requestedMoveSchema = Joi.object({
      cards: Joi.array().items(moveCardSchema).min(1).required(),
      src: Joi.string().pattern(/^((pile|stack)[0-9]|draw|discard)$/).required(),
      dst: Joi.string().pattern(/^((pile|stack)[0-9]|draw|discard)$/).required()
    });

    // Full combined schema
    const requestBodySchema = Joi.object({
      requestedMove: requestedMoveSchema.required()
    });

    try {

      // try to fetch game from db
      const game = await app.models.Game.findById(req.params.id);

      // game must exist
      if (!game) {
        res.status(404).send({ error: `unknown game: ${req.params.id}` });
      }

      // current user must be owner of game
      if (req.session.user._id.toString() !== game.owner.toString()) {
        return res.status(401).send({ error: "unauthorized" });
      }

      // validate request schema
      const data = await requestBodySchema.validateAsync(req.body, { stripUnknown: true });

      // validate the requested move
      try {
        const newState = await validateMove(game.state, data.requestedMove);
        if (newState) {

          try {
            await app.models.Move.create({
              user: req.session.user._id,
              game: game._id,
              cards: data.requestedMove.cards,
              src: data.requestedMove.src,
              dst: data.requestedMove.dst,
            });
          } catch (err) {
            console.error("Failed to save Move:", err);
            return res.status(500).send({ error: "Failed to record move" });
          }

          const src = data.requestedMove.src;
          const dst = data.requestedMove.dst;

          let points = 0;

          if (src === 'discard' && dst.startsWith('pile')) {
            points = 5;
          } else if (src === 'discard' && dst.startsWith('stack')) {
            points = 10;
          } else if (src.startsWith('pile') && dst.startsWith('stack')) {
            points = 10;
          } else if (src.startsWith('stack') && dst.startsWith('pile')) {
            points = -15;
          }

          // Track if tableau card was turned over
          const prevFaceDowns = game.state[dst]?.filter(c => !c.up).length;
          const newFaceDowns = newState[dst]?.filter(c => !c.up).length;
          if (prevFaceDowns > newFaceDowns) {
            points += 5;
          }

          // Track if draw pile was recycled
          if (src === 'draw' && dst === 'draw') {
            points = -100;
            if (game.score + points < 0) points = -game.score;
          }

          game.score += points;

          // clear redo history
          game.stateHistory = game.stateHistory.slice(0, game.currentStateIndex + 1);
          // push new state
          game.stateHistory.push(newState);
          game.currentStateIndex++;
          // update live state & counters
          game.state = newState;
          game.moves++;
          game.state.noMoves = checkStalemate(newState);
          game.state.won = checkWin(newState);
          if (game.state.won) game.won = true;
          await game.save();

        }
        return res.status(200).send({
          state: game.state,
          currentStateIndex: game.currentStateIndex,
          totalStates: game.stateHistory.length
        });
      } catch (err) {
        // invalid move
        res.status(422).send({
          error: `Invalid move: ${err.message}`,
          stack: err.stack,
        })

      }


    } catch (err) {

      console.log(`Game.post failure: ${err}`);

      if (err.name === "ValidationError" || err.isJoi) {
        return res.status(400).send({ error: err.message });
      }

      return res.status(500).send({ error: "internal server error" });

    }
  });

  // undo move endpoint
  app.put("/v1/game/:id/undo", async (req, res) => {
    if (!req.session.user)
      return res.status(401).send({ error: "unauthorized" });

    try {
      const game = await app.models.Game.findById(req.params.id);
      if (!game) {
        return res.status(404).send({ error: `unknown game: ${req.params.id}` });
      }

      if (req.session.user._id.toString() !== game.owner.toString()) {
        return res.status(401).send({ error: "unauthorized" });
      }

      if (game.currentStateIndex <= 0) {
        return res.status(400).send({ error: "No moves to undo" });
      }

      // Get current and previous states
      const current = game.stateHistory[game.currentStateIndex];
      const previous = game.stateHistory[game.currentStateIndex - 1];

      // Calculate score change by reverse move
      let scoreDelta = 0;

      const lastMove = await app.models.Move.findOne({ game: game._id }).sort({ _id: -1 });
      if (lastMove) {
        const { src, dst } = lastMove;

        if (src === 'discard' && dst.startsWith('pile')) {
          scoreDelta -= 5;
        } else if (src === 'discard' && dst.startsWith('stack')) {
          scoreDelta -= 10;
        } else if (src.startsWith('pile') && dst.startsWith('stack')) {
          scoreDelta -= 10;
        } else if (src.startsWith('stack') && dst.startsWith('pile')) {
          scoreDelta -= 15;
        } else if (src === 'draw' && dst === 'draw') {
          scoreDelta -= 100;
        }

        // Check if undoing a card flip
        const prevFaceDowns = previous[dst]?.filter(c => !c.up).length || 0;
        const currFaceDowns = current[dst]?.filter(c => !c.up).length || 0;
        if (currFaceDowns < prevFaceDowns) {
          scoreDelta -= 5;
        }
      }

      // Deduct scoreDelta and undo penalty
      game.score = game.score + scoreDelta - 5

      // Step back
      game.currentStateIndex--;
      game.state = game.stateHistory[game.currentStateIndex];
      game.state.noMoves = checkStalemate(game.state);
      game.state.won = checkWin(game.state);
      game.won = game.state.won;

      await game.save();

      return res.status(200).send({
        state: game.state,
        currentStateIndex: game.currentStateIndex,
        totalStates: game.stateHistory.length
      });

    } catch (err) {
      console.error(`Game.undo failure: ${err}`);
      return res.status(500).send({ error: "internal server error" });
    }
  });

  app.put("/v1/game/:id/redo", async (req, res) => {
    if (!req.session.user) {
      return res.status(401).send({ error: "unauthorized" });
    }

    try {
      const game = await app.models.Game.findById(req.params.id);
      if (!game) {
        return res.status(404).send({ error: `unknown game: ${req.params.id}` });
      }
      if (req.session.user._id.toString() !== game.owner.toString()) {
        return res.status(401).send({ error: "unauthorized" });
      }
      if (game.currentStateIndex >= game.stateHistory.length - 1) {
        return res.status(400).send({ error: "No moves to redo" });
      }

      // step forward
      game.currentStateIndex++;
      game.state = game.stateHistory[game.currentStateIndex];
      await game.save();

      return res.status(200).send({
        state: game.state,
        currentStateIndex: game.currentStateIndex,
        totalStates: game.stateHistory.length
      });
    } catch (err) {
      console.error(`Game.redo failure: ${err}`);
      return res.status(500).send({ error: "internal server error" });
    }
  });

  // Provide end-point to request shuffled deck of cards and initial state - for testing
  app.get("/v1/cards/shuffle", (req, res) => {
    res.send(shuffleCards(false));
  });

  app.get("/v1/cards/initial", (req, res) => {
    res.send(initialState());
  });
};
