import express from "express";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import pino from "pino-http";
import cors from "cors";

import authRoutes from "./routes/auth.routes";
import movieRoutes from "./routes/movie.routes";
import ratingRoutes from "./routes/rating.routes";
import recRoutes from "./routes/rec.routes";
import userRoutes from "./routes/user.routes";

const app = express();
app.use(pino());
app.use(cors({ origin: "*", credentials: true }));
app.use(express.json());
app.use(cookieParser());
app.use(helmet());

app.get("/health", (_req, res) => res.json({ ok: true }));

app.use("/auth", authRoutes);
app.use("/movies", movieRoutes);
app.use("/ratings", ratingRoutes);
app.use("/recommendations", recRoutes);
app.use("/users", userRoutes);

export default app;
