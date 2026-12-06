import { Router } from "express";
import trainControllers from "./train.controllers.ts";

export const trainRouter = Router();
trainRouter.get("/manage", trainControllers.getManagedTrains);
trainRouter.post("/", trainControllers.postTrain);
trainRouter.get("/", trainControllers.getCatalogTrains);
trainRouter.patch("/:trainId", trainControllers.patchTrain);
trainRouter.delete("/:trainId", trainControllers.removeTrain);
