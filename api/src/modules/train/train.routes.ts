import { Router } from "express";
import trainControllers from "./train.controllers.ts";

export const trainRouter = Router();
trainRouter.get('/',trainControllers.getAllTrains); 