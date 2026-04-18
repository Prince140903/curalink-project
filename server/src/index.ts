import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import mongoose from "mongoose";
import queryRouter from "./routes/query.js";

dotenv.config();

const app = express();
const port = Number.parseInt(process.env.PORT || "5000", 10);
const mongoUri =
  process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/curalink";

app.use(cors());
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "curalink-server" });
});

app.use("/api", queryRouter);

app.use(
  (
    err: Error,
    _req: express.Request,
    res: express.Response,
    _next: express.NextFunction,
  ) => {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  },
);

const startServer = async () => {
  try {
    await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 5000 });
    console.log("MongoDB connected");
  } catch (error) {
    console.warn("MongoDB connection failed. Continuing without persistence.");
  }

  app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
  });
};

void startServer();
