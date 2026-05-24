import { Router } from "express";
import { getSubjectsByBatch, getSubjectById } from "../controllers/subjects.controller.js";

const router = Router();

router.get("/:batchId", getSubjectsByBatch);
router.get("/detail/:subjectId", getSubjectById);

export default router;
