import type { Request, Response } from "express";
import paymentService from "./payment.service.ts";

const getAllPaymets = async (req: Request, res: Response) => {
    const payments = await paymentService.loadAllPayments();
    res.status(200).json({
        status: "success",
        data: payments
    });


};

export default {
    getAllPaymets
}