/* Copyright G. Hemingway, @2022 - All rights reserved */
"use strict";

const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const CardState = require("./card_state.cjs");

/***************** Game Model *******************/

/* Schema for overall solitaire game state */
let KlondikeGameState = new Schema(
  {
    pile1: { type: [CardState] },
    pile2: { type: [CardState] },
    pile3: { type: [CardState] },
    pile4: { type: [CardState] },
    pile5: { type: [CardState] },
    pile6: { type: [CardState] },
    pile7: { type: [CardState] },
    stack1: { type: [CardState] },
    stack2: { type: [CardState] },
    stack3: { type: [CardState] },
    stack4: { type: [CardState] },
    discard: { type: [CardState] },
    draw: { type: [CardState] },
    noMoves: { type: Boolean, default: false },
    won: { type: Boolean, default: false }
  },
  { _id: false }
);

/* Schema for overall game - not completely Klondike specific */
let Game = new Schema({
  owner: { type: Schema.ObjectId, ref: "User", required: true },
  start: { type: Date },
  end: { type: Date },
  state: { type: KlondikeGameState },
  stateHistory: {
    type: [KlondikeGameState],
    default: []
  },
  currentStateIndex: {
    type: Number,
    default: -1
  },
  game: {
    type: String,
    required: true,
    enum: ["klondike"]
  },
  active: { type: Boolean, default: true },
  color: { type: String, default: "red" },
  drawCount: { type: Number, default: 1 },
  score: { type: Number, default: 0 },
  won: { type: Boolean, default: false },
  moves: { type: [Number], default: 0 }
});

Game.pre("validate", function(next) {
  if (this.isNew && !this.start) {
    this.start = Date.now();
  }
  next();
});

module.exports = mongoose.model("Game", Game);
