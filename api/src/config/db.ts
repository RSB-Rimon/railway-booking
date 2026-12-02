import { MongoClient } from "mongodb";
import 'dotenv/config'

const client = new MongoClient(process.env.MONGODB_URI!);

export const connectDB = async () => {
  try {
    await client.connect();
    console.log("MongoDB connected successfully");

    return client
  } catch (error) {
    console.dir(error);
   
  }
};


export const db = client.db('railwayDB');