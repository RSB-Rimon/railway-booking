import app from "./app.ts";
import { connectDB } from "./config/db.ts";


app.listen(5000,()=>{
    connectDB()
});


