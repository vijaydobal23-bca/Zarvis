import express from "express";

import authRoutes from "./routes/auth.routes.js";
import chatRouter from "./routes/chat.routes.js";

import dotenv from "dotenv";
dotenv.config();
import cookieParser from "cookie-parser";

import morgan from "morgan";
import cors from "cors";

const app = express();

// Render runs behind a proxy: needed so secure cookies work
app.set("trust proxy", 1);
 
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser()); 
    
app.use(cors({
  origin:["http://localhost:5173","https://zarvis-tawny.vercel.app"],
  credentials: true,
  
}));

app.use(morgan("dev"));

app.use("/api/auth",authRoutes);
app.use("/api/chats",chatRouter);

export default app; 
 