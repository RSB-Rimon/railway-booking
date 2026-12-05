import app from "./app.ts";
import { connectDB } from "./config/db.ts";
import { ensureTrainIndexes } from "./modules/train/train.repository.ts";

const port = 5000;

async function startServer() {
  await connectDB();
  await ensureTrainIndexes();
  app.listen(port, () => {
    console.log(`API listening on port ${port}`);
  });
}

startServer().catch((error: unknown) => {
  console.error("API startup failed", error);
  process.exitCode = 1;
});
