import { betterAuth } from "better-auth";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { jwt } from "better-auth/plugins";

const uri = process.env.MONGODB_URI;
if (!uri) {
  console.warn("WARNING: MONGODB_URI is not set in environment variables. Using placeholder connection during compilation.");
}

const client = new MongoClient(uri || "mongodb://localhost:27017/placeholder");
const db = client.db();

export const auth = betterAuth({
  database: mongodbAdapter(db, {
    client,
  }),
  emailAndPassword: {
    enabled: true,
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID || "placeholder",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || "placeholder",
    },
  },
  plugins: [
    jwt()
  ],
  secret: process.env.BETTER_AUTH_SECRET || "placeholder_secret",
  baseURL: process.env.BETTER_AUTH_URL,
});
