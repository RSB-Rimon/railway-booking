import "dotenv/config";

import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";

import { db } from "../../config/db.ts";

function requiredEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

export const webOrigin = requiredEnv("WEB_ORIGIN");

export const auth = betterAuth({
  baseURL: requiredEnv("BETTER_AUTH_URL"),
  database: mongodbAdapter(db, { client: db.client }),
  emailAndPassword: {
    enabled: true,
    autoSignIn: true,
  },
  secret: requiredEnv("BETTER_AUTH_SECRET"),
  trustedOrigins: [webOrigin],
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: true,
        input: false,
        defaultValue: "PASSENGER",
      },
    },
  },
});
