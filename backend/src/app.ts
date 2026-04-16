import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";

export const app = express();

// 🛡️ Security middleware
app.use(helmet());

// 🌐 CORS
app.use(cors({
  origin: "*",
  credentials: true,
}));

//  Body parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

//  Logger
app.use(morgan("dev"));

//  Routes


//  404 handler
app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});