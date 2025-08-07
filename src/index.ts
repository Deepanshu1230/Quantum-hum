import express from "express"
import cors from "cors";
import dotenv from "dotenv";
import { PrismaClient } from "@prisma/client";
import { userRouter } from "./route/user";



dotenv.config();

const app=express();
const PORT=process.env.PORT || " ";



app.use(cors());
app.use(express.json());


//Routers


app.use("/api/v1/user",userRouter);






app.get("/",(req,res) => {
    res.json({
        message:"Bakcned i working fine"
    })

})














app.listen(PORT,()=>{
    console.log(`🚀 Server running on port ${PORT}`)
})


