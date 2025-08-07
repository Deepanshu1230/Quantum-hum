import { PrismaClient } from "@prisma/client";
import express from "express";
import bcrypt from "bcrypt";
import { sign } from "crypto";
import dotenv from "dotenv";
import jwt from "jsonwebtoken";

export const userRouter = express();

dotenv.config();

userRouter.post("/signup", async (req, res) => {
  const prisma = new PrismaClient();
  const { email, password, name } = req.body;
  const hash = await bcrypt.hash(password, 10);
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET is not defined");
  }
  try {
    const users = await prisma.user.create({
      data: {
        email,
        name,
        password: hash,
      },
    });

    const token = await jwt.sign({ id: users.id }, secret);

    res.send({
      jwt: token,
      users,
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Signup failed" });
  }
});

userRouter.get("/signin",async (req,res) => {

    try{
        const prisma=new PrismaClient();
    const secret = process.env.JWT_SECRET;
    if (!secret) {
    throw new Error("JWT_SECRET is not defined");
  }
    const body=req.body;

    const user=await prisma.user.findUnique({
        where:{
            email:body.email,
            
        }

    })

    if(!user){
       return res.status(403).json({
            message:"Incorrect Credentials"
        });
    }


    const verifyPassword=bcrypt.compareSync(body.password,user.password);

    if(!verifyPassword){
        res.status(403).json({
            message:"Enter Valid Password"
        })
    }

     const token=await jwt.sign({id:user.id},secret);

     res.json({
        jwt:token,
        user:{
            id: user.id,
             name: user.name,
            email: user.email,
        }
     })

    }
    catch(e){
        res.status(403).json({
            message:"Enter Valid Details"
        })

    }
    
})
