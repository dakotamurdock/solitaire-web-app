/* Copyright G. Hemingway, @2022 - All rights reserved */
"use strict";

const Joi = require("joi");
const {
  initialState,
  shuffleCards,
  filterGameForProfile,
  filterMoveForResults,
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
        state: [],
      };
      switch (data.draw) {
        case "Draw 1":
          newGame.drawCount = 1;
          break;
        case "Draw 3":
          newGame.drawCount = 3;
          break;
        default:
          newGame.drawCount = 1;
      }
      console.log(newGame);
      // Generate a new initial game state
      newGame.state = initialState();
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
      if (!game) {
        res.status(404).send({ error: `unknown game: ${req.params.id}` });
      } else {
        const state = game.state.toJSON();
        let results = filterGameForProfile(game);
        results.start = Date.parse(results.start);
        results.cards_remaining =
          52 -
          (state.stack1.length +
            state.stack2.length +
            state.stack3.length +
            state.stack4.length);
        // Do we need to grab the moves
        if (req.query.moves === "") {
          const moves = await app.models.Move.find({ game: req.params.id });
          state.moves = moves.map((move) => filterMoveForResults(move));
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
        const newState = await validateMove(
          game.state
          , data.requestedMove
        )
        if (newState) {
          game.state = newState;
          game.moves += 1;
          game.state.noMoves = checkStalemate(game.state)
          game.state.won = checkWin(game.state)
          if (game.state.won) {
            game.won = game.state.won
          }
          await game.save();
        }
        return res.status(200).send(game.state);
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
  })

  // Provide end-point to request shuffled deck of cards and initial state - for testing
  app.get("/v1/cards/shuffle", (req, res) => {
    res.send(shuffleCards(false));
  });
  app.get("/v1/cards/initial", (req, res) => {
    res.send(initialState());
  });
};
