const express  = require("express");
const http     = require("http");
const { Server } = require("socket.io");
const connectDB = require("./config/db");
const cors     = require("cors");
const { trackUserConnection, getUsersInTimeRange } = require("./services/userTracker");
const getSystemMetrics = require("./utils/systemMetrics");
const authRoutes = require("./routes/authRoutes");

const app    = express();
const server = http.createServer(app);

connectDB();

const allowedOrigins = (
  process.env.CLIENT_URLS ||
  "http://localhost:3000,http://127.0.0.1:3000,http://localhost:3001,http://127.0.0.1:3001"
)
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

const corsOptions = {
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    return callback(new Error(`Origin ${origin} is not allowed by CORS`));
  },
};

const io = new Server(server, { cors: corsOptions });

app.use(express.json());
app.use(cors(corsOptions));

// ── AUTH ROUTES ──
app.use("/api/auth", authRoutes);

// ── IN-MEMORY ERROR LOG ──
const errors = [];

// ── SOCKET.IO ──
const userSockets = new Map();

io.on("connection", (socket) => {
  console.log("New socket connected:", socket.id);

  socket.on("user-connected", (email) => {
    socket.email = email;
    const session = trackUserConnection(email);
    socket.on("disconnect", () => session.disconnect());

    if (!userSockets.has(email)) userSockets.set(email, new Set());
    userSockets.get(email).add(socket.id);
    io.emit("active-users", userSockets.size);
  });

  socket.on("user-logout", (email) => {
    if (userSockets.has(email)) {
      const sockets = userSockets.get(email);
      sockets.delete(socket.id);
      if (sockets.size === 0) userSockets.delete(email);
    }
    io.emit("active-users", userSockets.size);
  });

  socket.on("disconnect", () => {
    if (socket.email && userSockets.has(socket.email)) {
      const sockets = userSockets.get(socket.email);
      sockets.delete(socket.id);
      if (sockets.size === 0) userSockets.delete(socket.email);
    }
    io.emit("active-users", userSockets.size);
  });
});

// ── ERROR ENDPOINTS ──
app.get("/api/errors", (req, res) => res.json(errors));

app.post("/api/errors", (req, res) => {
  const { user, component, errorType, message, stack, time } = req.body;
  const errorData = { user, component, errorType, message, stack, time: time || new Date() };
  errors.push(errorData);
  io.emit("new-error", errorData);
  res.json({ success: true });
});

// ── WEEKLY USERS HELPER ──
// Returns an array of 7 daily unique user counts (oldest → newest)
function getWeeklyUsers() {
  const days = [];
  for (let i = 6; i >= 0; i--) {
    days.push(getUsersInTimeRange(24 * (i + 1), 24 * i));
  }
  return days;
}

// ── DASHBOARD ──
app.get("/api/insights/dashboard", async (req, res) => {
  try {
    res.json({
      activeUsers:       userSockets.size,
      lastHourUsers:     getUsersInTimeRange(1, 0),
      lastTwoHoursUsers: getUsersInTimeRange(2, 1),
      lastDayUsers:      getUsersInTimeRange(24, 0),
      weeklyUsers:       getWeeklyUsers(),
      errors:            errors,
      systemMetrics:     getSystemMetrics(),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error fetching insights" });
  }
});
// DELETE a single error/activity log by index
app.delete("/api/errors/:index", (req, res) => {
  const index = parseInt(req.params.index);
  if (isNaN(index) || index < 0 || index >= errors.length) {
    return res.status(400).json({ message: "Invalid index" });
  }
  errors.splice(index, 1);
  res.json({ success: true });
});

// DELETE all errors/activity logs
app.delete("/api/errors", (req, res) => {
  errors.length = 0;
  res.json({ success: true });
});

// ── ACTIVE USERS ──
app.get("/api/insights/users", (req, res) => res.json({ activeUsers: userSockets.size }));

const PORT = process.env.PORT || 5001;
server.listen(PORT, () => console.log(`OIP Server running on port ${PORT}`));
