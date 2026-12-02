import { paymentCollection } from "./payment.model.ts";

const loadAllPayments = async ()=>{

    const cursor = paymentCollection.find()
    return await cursor.toArray()

};

export default {
    loadAllPayments
}