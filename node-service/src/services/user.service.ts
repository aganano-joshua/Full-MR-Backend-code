import { User } from "../config/db";
import mongoose, { Schema } from "mongoose";

/**
 * We store user preferences (genres, languages, etc.) in Mongo for flexibility.
 * This defines a small FeatureStore model locally (no change needed to your existing config).
 */
const FeatureStoreSchema = new Schema(
  {
    userId: { type: String, index: true, unique: true },
    features: {
      type: Schema.Types.Mixed,
      default: {},
    },
    updatedAt: { type: Date, default: Date.now },
  },
  { collection: "feature_store" }
);

type FeatureStoreDoc = mongoose.Document & { userId: string; features: any };
const FeatureStore =
  (mongoose.models.FeatureStore as mongoose.Model<FeatureStoreDoc>) ||
  mongoose.model<FeatureStoreDoc>("FeatureStore", FeatureStoreSchema);

export async function getUserById(id: string) {
  return User.findByPk(id);
}

export async function getPublicProfile(id: string) {
  const u = await User.findByPk(id, { attributes: ["id", "email", "createdAt", "updatedAt"] });
  return u;
}

export async function getPreferences(userId: string) {
  const doc = await FeatureStore.findOne({ userId });
  return doc?.features ?? {};
}

export async function updatePreferences(userId: string, features: any) {
  const updated = await FeatureStore.findOneAndUpdate(
    { userId },
    { $set: { features, updatedAt: new Date() } },
    { upsert: true, new: true }
  );
  return updated.features;
}
