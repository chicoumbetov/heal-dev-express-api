import cors from "cors"
import dotenv from "dotenv"
import express from "express"
import fs from 'fs'
import helmet from "helmet"
import morgan from "morgan"

import { errorHandler } from "./middleware/errorHandler"
import { logger } from "./utils/logger"

import path from "path"

dotenv.config()

const app = express()

const absolutePath = path.join(__dirname, 'asset', 'test.txt')
const f = fs.readFileSync(absolutePath, 'utf-8');
console.log(f);

app.use(helmet()) // Security headers
app.use(cors()) // Enable CORS
app.use(express.json()) // Parse JSON bodies
app.use(morgan("dev")) // HTTP request logger

// Routes
app.get("/", (req, res) => { // health
  res.json({ status: "ok", message: "Server is running" })
})

// Error handling middleware
app.use(errorHandler)

// Start server
const startServer = async () => {
  try {
    const PORT = process.env.PORT || 3001
    app.listen(PORT, () => {
      logger.info(`Server is running on port ${PORT}`)
    })
  } catch (error) {
    logger.error("Failed to start server:", error)
    process.exit(1)
  }
}

startServer()
