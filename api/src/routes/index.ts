import { Router } from "express";

import { adminUsersRouter } from "../modules/admin/admin.users.routes.ts";
import { bookingRouter } from "../modules/booking/booking.routes.ts";
import { availabilityRouter } from "../modules/availability/avilability.route.ts";
import { paymentRouter } from "../modules/payment/payment.routes.ts";
import { trainRouter } from "../modules/train/train.routes.ts";

const router = Router();
router.use("/trains", trainRouter);
router.use("/payments", paymentRouter);
router.use("/bookings", bookingRouter);
router.use("/availability", availabilityRouter);
router.use("/admin", adminUsersRouter);

export default router;
