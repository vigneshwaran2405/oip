// services/userTracker.js

let userSessions = []; // { userId, connectedAt, disconnectedAt }
let sessionTimeline = [];

function trackUserConnection(userId) {

  const session = {
    userId,
    connectedAt: Date.now(),
    disconnectedAt: null
  };

  userSessions.push(session);

  return {
    disconnect: () => {

      session.disconnectedAt = Date.now();

    }
  };
}


// Users in time range
function getUsersInTimeRange(hoursAgoStart, hoursAgoEnd) {

  const now = Date.now();
  const startTime = now - hoursAgoStart * 60 * 60 * 1000;
  const endTime = now - hoursAgoEnd * 60 * 60 * 1000;

  const users = new Set();

  userSessions.forEach(session => {

    const sessionStart = session.connectedAt;
    const sessionEnd = session.disconnectedAt || now;

    if (sessionEnd >= startTime && sessionStart <= endTime) {
      users.add(session.userId);
    }

  });

  return users.size;
}


// Active users
function getActiveUsers() {
   return userSessions.filter(session => 
    !session.disconnectedAt).length;
 }

module.exports = {
  trackUserConnection,
  getUsersInTimeRange,
  getActiveUsers,
};