const ErrorLog = require("../models/ErrorLog");

let errors = [];

async function logError(userId, type, message) {
  const error = new ErrorLog({
    userId,
    type,
    message
  });

  await error.save();
}

async function getErrorsDB(startTime, endTime) {
  return await ErrorLog.find({
    time: { $gte: startTime, $lte: endTime }
  });
}

module.exports = {

  logError,
  getErrorsDB
};