import { Router, type IRouter } from "express";
import healthRouter from "./health.js";
import batchesRouter from "./batches.js";
import subjectsRouter from "./subjects.js";
import chaptersRouter from "./chapters.js";
import lecturesRouter from "./lectures.js";
import adminRouter from "./admin.js";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/batches", batchesRouter);
router.use("/subjects", subjectsRouter);
router.use("/chapters", chaptersRouter);
router.use("/lectures", lecturesRouter);
router.use("/admin", adminRouter);

export default router;
