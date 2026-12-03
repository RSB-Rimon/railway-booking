import app from "./app.ts";
import { connectDB } from "./config/db.ts";

const port = 5000;

async function startServer() {
  await connectDB();
  app.listen(port, () => {
    console.log(`API listening on port ${port}`);
  });
}

startServer().catch((error: unknown) => {
  console.error("API startup failed", error);
  process.exitCode = 1;
});

