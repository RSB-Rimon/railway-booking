import { Router } from "express";

import bookingControllers from "./booking.controllers.ts";

export const bookingRouter = Router();

bookingRouter.post("/", bookingControllers.postBooking);
