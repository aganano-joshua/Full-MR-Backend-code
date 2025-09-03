import dotenv from "dotenv";
dotenv.config();

export const env = {
  PORT: process.env.PORT,
  JWT_SECRET: process.env.JWT_SECRET || "changeme",

  PG: {
    host: process.env.PG_HOST || "localhost",
    port: Number(process.env.PG_PORT || 5432),
    user: process.env.PG_USER || "movie_user",
    password: process.env.PG_PASSWORD || "movie_pass",
    database: process.env.PG_DB || "movie_db",
  },

  MONGO_URL: process.env.MONGO_URL || "mongodb://root:example@localhost:27017",
  REDIS_URL: process.env.REDIS_URL || "redis://localhost:6379",
};
