// import { Sequelize, DataTypes, Model, InferAttributes, InferCreationAttributes, CreationOptional } from "sequelize";
// import mongoose, { Schema } from "mongoose";
// import { env } from "./env";

// /** ---------- Sequelize (Postgres) ---------- */
// export const sequelize = new Sequelize(env.PG.database, env.PG.user, env.PG.password, {
//   host: env.PG.host,
//   port: env.PG.port,
//   dialect: "postgres",
//   logging: false,
// });

// /** Users */
// export class User extends Model<InferAttributes<User>, InferCreationAttributes<User>> {
//   declare id: CreationOptional<string>;
//   declare email: string;
//   declare passwordHash: string;
// }
// User.init({
//   id: { type: DataTypes.UUID, primaryKey: true, defaultValue: DataTypes.UUIDV4 },
//   email: { type: DataTypes.STRING, unique: true, allowNull: false },
//   passwordHash: { type: DataTypes.STRING, allowNull: false },
// }, { sequelize, tableName: "users", timestamps: true });

// /** Movies */
// // export class Movie extends Model<InferAttributes<Movie>, InferCreationAttributes<Movie>> {
// //   declare id: CreationOptional<string>;
// //   declare externalId: string | null;
// //   declare title: string;
// //   declare year: number | null;
// //   declare genres: string[] | null;
// //   declare metadata: object | null;
// // }
// // Movie.init({
// //   id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: false, },
// //   externalId: { type: DataTypes.STRING },
// //   title: { type: DataTypes.STRING, allowNull: false },
// //   year: { type: DataTypes.INTEGER },
// //   genres: { type: DataTypes.ARRAY(DataTypes.STRING), defaultValue: [] },
// //   metadata: { type: DataTypes.JSONB, defaultValue: {} },
// // }, { sequelize, tableName: "movies", timestamps: true });
// export class Movie extends Model<
//   InferAttributes<Movie>,
//   InferCreationAttributes<Movie>
// > {
//   declare id: CreationOptional<string>;
//   declare externalId: string | null;
//   declare title: string;
//   declare year: number | null;
//   declare genres: string[] | null;
//   declare metadata: object | null;
// }

// Movie.init(
//   {
//     id: {
//       type: DataTypes.UUID,
//       primaryKey: true,
//       defaultValue: DataTypes.UUIDV4,
//     },
//     externalId: {
//       type: DataTypes.STRING,
//     },
//     title: {
//       type: DataTypes.STRING,
//       allowNull: false,
//     },
//     year: {
//       type: DataTypes.INTEGER,
//     },
//     genres: {
//       type: DataTypes.ARRAY(DataTypes.STRING), // PostgreSQL only
//       defaultValue: [],
//     },
//     metadata: {
//       type: DataTypes.JSONB, // PostgreSQL only
//       defaultValue: {},
//     },
//   },
//   { sequelize, tableName: "movies", timestamps: true }
// );


// /** Ratings */
// export class Rating extends Model<InferAttributes<Rating>, InferCreationAttributes<Rating>> {
//   declare userId: string;
//   declare movieId: string;
//   declare rating: number;
//   declare ratedAt: CreationOptional<Date>;
// }
// Rating.init({
//   userId: { type: DataTypes.UUID, allowNull: false, primaryKey: true },
//   movieId: { type: DataTypes.UUID, allowNull: false, primaryKey: true },
//   rating: { type: DataTypes.SMALLINT, allowNull: false, validate: { min: 0, max: 5 } },
//   ratedAt: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
// }, { sequelize, tableName: "ratings", timestamps: false });

// /** Interactions (implicit) */
// export class Interaction extends Model<InferAttributes<Interaction>, InferCreationAttributes<Interaction>> {
//   declare userId: string;
//   declare movieId: string;
//   declare clicks: number;
//   declare watchSeconds: number;
//   declare lastInteracted: CreationOptional<Date>;
// }
// Interaction.init({
//   userId: { type: DataTypes.UUID, allowNull: false, primaryKey: true },
//   movieId: { type: DataTypes.UUID, allowNull: false, primaryKey: true },
//   clicks: { type: DataTypes.INTEGER, defaultValue: 0 },
//   watchSeconds: { type: DataTypes.INTEGER, defaultValue: 0 },
//   lastInteracted: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
// }, { sequelize, tableName: "interactions", timestamps: false });

// /** MF factors (for SVD) */
// export class MFUserFactor extends Model<InferAttributes<MFUserFactor>, InferCreationAttributes<MFUserFactor>> {
//   declare userId: string;
//   declare factors: number[];
//   declare bias: number;
// }
// MFUserFactor.init({
//   userId: { type: DataTypes.UUID, primaryKey: true },
//   factors: { type: DataTypes.ARRAY(DataTypes.FLOAT), allowNull: false },
//   bias: { type: DataTypes.FLOAT, defaultValue: 0 },
// }, { sequelize, tableName: "mf_user_factors", timestamps: true });

// export class MFItemFactor extends Model<InferAttributes<MFItemFactor>, InferCreationAttributes<MFItemFactor>> {
//   declare movieId: string;
//   declare factors: number[];
//   declare bias: number;
// }
// MFItemFactor.init({
//   movieId: { type: DataTypes.UUID, primaryKey: true },
//   factors: { type: DataTypes.ARRAY(DataTypes.FLOAT), allowNull: false },
//   bias: { type: DataTypes.FLOAT, defaultValue: 0 },
// }, { sequelize, tableName: "mf_item_factors", timestamps: true });

// /** Associations */
// User.hasMany(Rating, { foreignKey: "userId", onDelete: "CASCADE" });
// Movie.hasMany(Rating, { foreignKey: "movieId", onDelete: "CASCADE" });
// Rating.belongsTo(User, { foreignKey: "userId" });
// Rating.belongsTo(Movie, { foreignKey: "movieId" });

// User.hasMany(Interaction, { foreignKey: "userId", onDelete: "CASCADE" });
// Movie.hasMany(Interaction, { foreignKey: "movieId", onDelete: "CASCADE" });
// Interaction.belongsTo(User, { foreignKey: "userId" });
// Interaction.belongsTo(Movie, { foreignKey: "movieId" });

// /** ---------- Mongoose (Mongo) ---------- */
// export const mongo = mongoose;
// const SimilarItemSchema = new Schema({
//   movieId: { type: String, index: true },
//   neighbors: [{ movieId: String, score: Number }],
//   updatedAt: { type: Date, default: Date.now }
// }, { collection: "similar_items" });

// const SimilarUserSchema = new Schema({
//   userId: { type: String, index: true },
//   neighbors: [{ userId: String, score: Number }],
//   updatedAt: { type: Date, default: Date.now }
// }, { collection: "similar_users" });

// const EventLogSchema = new Schema({
//   userId: String,
//   movieId: String,
//   type: String,            // click|play|finish
//   duration: Number,
//   ts: { type: Date, default: Date.now }
// }, { collection: "event_logs" });

// export const SimilarItem = mongoose.model("SimilarItem", SimilarItemSchema);
// export const SimilarUser = mongoose.model("SimilarUser", SimilarUserSchema);
// export const EventLog = mongoose.model("EventLog", EventLogSchema);

// /** Connectors */
// export async function connectDB() {
//   await sequelize.authenticate();
//   console.log("✅ Postgres connected");
//   await mongoose.connect(env.MONGO_URL, { dbName: "movie" });
//   console.log("✅ Mongo connected");
// }
// export async function syncRelational() {
//   await sequelize.sync({ alter: true });
//   console.log("✅ Sequelize models synchronized");
// }

import { Sequelize, DataTypes, Model, InferAttributes, InferCreationAttributes, CreationOptional } from "sequelize";
import mongoose, { Schema } from "mongoose";
import { env } from "./env";

/** ---------- Sequelize (Postgres) ---------- */
export const sequelize = new Sequelize(env.PG.database, env.PG.user, env.PG.password, {
  host: env.PG.host,
  port: env.PG.port,
  dialect: "postgres",
  logging: false,
});

/** Users (keep UUIDs for app users) */
export class User extends Model<InferAttributes<User>, InferCreationAttributes<User>> {
  declare id: CreationOptional<number>;
  declare email: string;
  declare passwordHash: string;
}
User.init({
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  email: { type: DataTypes.STRING, unique: true, allowNull: false },
  passwordHash: { type: DataTypes.STRING, allowNull: false },
}, { sequelize, tableName: "users", timestamps: true });

/** Movies (MovieLens IDs are integers) */
export class Movie extends Model<
  InferAttributes<Movie>,
  InferCreationAttributes<Movie>
> {
  declare id: number;
  declare externalId: string | null;
  declare title: string;
  declare year: number | null;
  declare genres: string[] | null;
  declare metadata: object | null;
}

Movie.init(
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: false, // since CSV provides IDs
    },
    externalId: { type: DataTypes.STRING },
    title: { type: DataTypes.STRING, allowNull: false },
    year: { type: DataTypes.INTEGER },
    genres: { type: DataTypes.ARRAY(DataTypes.STRING), defaultValue: [] },
    metadata: { type: DataTypes.JSONB, defaultValue: {} },
  },
  { sequelize, tableName: "movies", timestamps: true }
);

/** Ratings */
export class Rating extends Model<InferAttributes<Rating>, InferCreationAttributes<Rating>> {
  declare userId: number;
  declare movieId: number;
  declare rating: number;
  declare ratedAt: CreationOptional<Date>;
}
Rating.init({
  userId: { type: DataTypes.INTEGER, allowNull: false, primaryKey: true },
  movieId: { type: DataTypes.INTEGER, allowNull: false, primaryKey: true },
  rating: { type: DataTypes.FLOAT, allowNull: false, validate: { min: 0.5, max: 5 } },
  ratedAt: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
}, { sequelize, tableName: "ratings", timestamps: false });

/** Interactions (implicit feedback) */
export class Interaction extends Model<InferAttributes<Interaction>, InferCreationAttributes<Interaction>> {
  declare userId: number;
  declare movieId: number;
  declare clicks: number;
  declare watchSeconds: number;
  declare lastInteracted: CreationOptional<Date>;
}
Interaction.init({
  userId: { type: DataTypes.INTEGER, allowNull: false, primaryKey: true },
  movieId: { type: DataTypes.INTEGER, allowNull: false, primaryKey: true },
  clicks: { type: DataTypes.INTEGER, defaultValue: 0 },
  watchSeconds: { type: DataTypes.INTEGER, defaultValue: 0 },
  lastInteracted: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
}, { sequelize, tableName: "interactions", timestamps: false });

/** MF factors (for SVD, etc.) */
export class MFUserFactor extends Model<InferAttributes<MFUserFactor>, InferCreationAttributes<MFUserFactor>> {
  declare userId: number;
  declare factors: number[];
  declare bias: number;
}
MFUserFactor.init({
  userId: { type: DataTypes.INTEGER, primaryKey: true },
  factors: { type: DataTypes.ARRAY(DataTypes.FLOAT), allowNull: false },
  bias: { type: DataTypes.FLOAT, defaultValue: 0 },
}, { sequelize, tableName: "mf_user_factors", timestamps: true });

export class MFItemFactor extends Model<InferAttributes<MFItemFactor>, InferCreationAttributes<MFItemFactor>> {
  declare movieId: number;
  declare factors: number[];
  declare bias: number;
}
MFItemFactor.init({
  movieId: { type: DataTypes.INTEGER, primaryKey: true },
  factors: { type: DataTypes.ARRAY(DataTypes.FLOAT), allowNull: false },
  bias: { type: DataTypes.FLOAT, defaultValue: 0 },
}, { sequelize, tableName: "mf_item_factors", timestamps: true });

/** Associations */
// User.hasMany(Rating, { foreignKey: "userId", onDelete: "CASCADE" });
Movie.hasMany(Rating, { foreignKey: "movieId", onDelete: "CASCADE" });
// Rating.belongsTo(User, { foreignKey: "userId" });
Rating.belongsTo(Movie, { foreignKey: "movieId" });

User.hasMany(Interaction, { foreignKey: "userId", onDelete: "CASCADE" });
Movie.hasMany(Interaction, { foreignKey: "movieId", onDelete: "CASCADE" });
Interaction.belongsTo(User, { foreignKey: "userId" });
Interaction.belongsTo(Movie, { foreignKey: "movieId" });

/** ---------- Mongoose (Mongo) ---------- */
export const mongo = mongoose;
const SimilarItemSchema = new Schema({
  movieId: { type: String, index: true },
  neighbors: [{ movieId: String, score: Number }],
  updatedAt: { type: Date, default: Date.now }
}, { collection: "similar_items" });

const SimilarUserSchema = new Schema({
  userId: { type: String, index: true },
  neighbors: [{ userId: String, score: Number }],
  updatedAt: { type: Date, default: Date.now }
}, { collection: "similar_users" });

const EventLogSchema = new Schema({
  userId: String,
  movieId: String,
  type: String,            // click|play|finish
  duration: Number,
  ts: { type: Date, default: Date.now }
}, { collection: "event_logs" });

export const SimilarItem = mongoose.model("SimilarItem", SimilarItemSchema);
export const SimilarUser = mongoose.model("SimilarUser", SimilarUserSchema);
export const EventLog = mongoose.model("EventLog", EventLogSchema);

/** Connectors */
export async function connectDB() {
  await sequelize.authenticate();
  console.log("✅ Postgres connected");
  await mongoose.connect(env.MONGO_URL, { dbName: "movie" });
  console.log("✅ Mongo connected");
}
export async function syncRelational() {
  await sequelize.sync({ alter: true });
  console.log("✅ Sequelize models synchronized");
}
