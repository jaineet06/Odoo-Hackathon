import "dotenv/config";
import express from "express";
import cors from "cors";

import authRoutes from "./routes/auth.routes.js";
import userRoutes from "./routes/user.routes.js";
import tripRoutes from "./routes/trip.routes.js";
import stopRoutes from "./routes/stop.routes.js";
import activityRoutes from "./routes/activity.routes.js";
import stopActivityRoutes from "./routes/stopActivity.routes.js";
import budgetRoutes from "./routes/budget.routes.js";
import packingRoutes from "./routes/packing.routes.js";
import noteRoutes from "./routes/note.routes.js";
import cityRoutes from "./routes/city.routes.js";
import adminRoutes from "./routes/admin.routes.js";
import uploadRoutes from "./routes/upload.routes.js";
import communityRoutes from "./routes/community.routes.js";
import chatRoutes from "./routes/chat.routes.js";

import { errorMiddleware } from "./middleware/error.middleware.js";

const app = express();
const PORT = process.env.PORT || 3000;
const allowedOrigins = new Set([
  "http://localhost:5173",
  "http://localhost:3000",
  "https://traveloop-trip-planner.vercel.app",
  ...(process.env.CORS_ORIGINS
    ? process.env.CORS_ORIGINS.split(",").map((origin) => origin.trim()).filter(Boolean)
    : []),
]);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow non-browser requests (no Origin header) and configured frontends.
      if (!origin || allowedOrigins.has(origin)) {
        callback(null, true);
        return;
      }
      callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
  }),
);
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({ ok: true });
});

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/upload", uploadRoutes);
app.use("/api/trips", tripRoutes);
app.use("/api/trips/:tripId/stops", stopRoutes);
app.use("/api/trips/:tripId/budget", budgetRoutes);
app.use("/api/trips/:tripId/packing", packingRoutes);
app.use("/api/trips/:tripId/notes", noteRoutes);
app.use("/api/activities", activityRoutes);
app.use("/api/stops/:stopId/activities", stopActivityRoutes);
app.use("/api/cities", cityRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/community", communityRoutes);
app.use("/api/chat", chatRoutes);

app.use(errorMiddleware);

app.get('/', (req, res) => {
  res.send('Traveloop API is running');
});

if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`Traveloop API listening on port ${PORT}`);
  });
}

export default app;
