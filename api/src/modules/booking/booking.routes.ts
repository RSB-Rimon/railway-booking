import { Router } from "express";

import bookingControllers from "./booking.controllers.ts";

export const bookingRouter = Router();

bookingRouter.get("/:bookingId", bookingControllers.getBookingById);
bookingRouter.post("/", bookingControllers.postBooking);
