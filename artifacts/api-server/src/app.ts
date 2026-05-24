import express, { type Express } from "express";
import cors from "cors";
import pinoHttp from "pino-http";
import router from "./routes/index.js";
import { logger } from "./lib/logger.js";
import { errorHandler } from "./middlewares/errorHandler.js";
import { notFound } from "./middlewares/notFound.js";

const app: Express = express();

app.use(
  pinoHttp({
    logger,
    serializers: {
      req(req) {
        return {
          id: req.id,
          method: req.method,
          url: req.url?.split("?")[0],
        };
      },
      res(res) {
        return {
          statusCode: res.statusCode,
        };
      },
    },
  }),
);

app.use(
  cors({
    origin: "*",
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/api", (_req, res) => {
  res.json({
    success: true,
    message: "Tech Academy Backend Running 🚀",
    platform: "TECH ACADEMY",
    version: "1.0.0",
    endpoints: {
      health:    "GET  /api/healthz",
      batches:   "GET  /api/batches",
      subjects:  "GET  /api/subjects/:batchId",
      chapters:  "GET  /api/chapters/:subjectId",
      lectures:  "GET  /api/lectures/:chapterId",
      admin:     "GET  /api/admin/stats",
    },
  });
});

app.use("/api", router);

app.use(notFound);
app.use(errorHandler);

export default app;
