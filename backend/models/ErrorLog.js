  const mongoose = require("mongoose");

  const ErrorSchema = new mongoose.Schema({
    userId: String,
    type: String,
    message: String,
    time: { type: Date, default: Date.now }
  });

  module.exports = mongoose.model("ErrorLog", ErrorSchema);