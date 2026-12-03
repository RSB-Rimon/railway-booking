import { toNodeHandler } from "better-auth/node";
import cors from "cors";
import express, { type Express, type Request, type Response } from "express";

import { auth, webOrigin } from "./modules/identity/auth.ts";
import router from "./routes/index.ts";

const app: Express = express();

app.use(cors({ origin: webOrigin, credentials: true }));
app.all("/api/auth/*splat", toNodeHandler(auth));
app.use(express.json());
app.use("/api/v1", router);

app.get("/", (req: Request, res: Response) => {
  res.send("Hello Rail Buddy!");
});

export default app;
