import { MongoClient } from "mongodb";
import "dotenv/config";

const mongoUri = process.env.MONGODB_URI;

if (!mongoUri) {
  throw new Error("Missing required environment variable: MONGODB_URI");
}

const client = new MongoClient(mongoUri);

export const connectDB = async () => {
  await client.connect();
  console.log("MongoDB connected successfully");
  return client;
};

export const db = client.db("railwayDB");