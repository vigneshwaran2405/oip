const { getActiveUsers, getUsersInTimeRange } = require("../services/userTracker");
const { getErrors } = require("../services/errorTracker");
const getSystemMetrics = require("../utils/systemMetrics");

exports.getInsights = async (req, res) => {
  try {
    const now = Date.now();
    const oneHourAgo = 1;
    const twoHoursAgo = 2;
    const oneDayAgo = 24;

    const insights = {
      activeUsers: getActiveUsers(),
      lastHourUsers: getUsersInTimeRange(oneHourAgo, 0),
      lastTwoHoursUsers: getUsersInTimeRange(twoHoursAgo, oneHourAgo),
      lastDayUsers: getUsersInTimeRange(oneDayAgo, 0),
      errors: await getErrors(new Date(now - oneDayAgo * 60 * 60 * 1000), new Date()),
      systemMetrics: getSystemMetrics()
    };

    res.json(insights);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Error fetching insights" });
  }
};