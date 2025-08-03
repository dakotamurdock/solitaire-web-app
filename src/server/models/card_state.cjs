/* Copyright G. Hemingway, @2022 - All rights reserved */
"use strict";

const mongoose = require("mongoose");
const Schema = mongoose.Schema;

/***************** CardState Model *******************/

/* Schema for individual card state within Klondike */
let CardState = new Schema(
  {
    suit: {
      type: String,
      required: false,
      enum: ["hearts", "spades", "diamonds", "clubs", null]
    },
    value: {
      type: String,
      required: false,
      enum: ["ace", 2, 3, 4, 5, 6, 7, 8, 9, 10, "jack", "queen", "king", null]
    },
    up: { type: Boolean, required: true, default: false }
  },
  { _id: false }
);

module.exports = CardState;
