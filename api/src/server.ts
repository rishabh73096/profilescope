import { createApp } from "./app.js";
import { env } from "./config/env.js";
import { connectMongo } from "./db/mongo.js";

async function start() {
  if (env.mongodbUri) {
    await connectMongo();
    console.log("Connected to MongoDB Atlas (database: profilescope)");
  }

  const app = createApp();
  app.listen(env.port, () => {
    console.log(`ProfileScope API listening on http://localhost:${env.port}`);
  });
}

start().catch((err) => {
  console.error("Failed to start ProfileScope API:", err);
  process.exit(1);
});
