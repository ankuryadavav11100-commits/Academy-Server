import { Router } from "express";
import { getChaptersBySubject, getChapterById } from "../controllers/chapters.controller.js";

const router = Router();

router.get("/:subjectId", getChaptersBySubject);
router.get("/detail/:chapterId", getChapterById);

export default router;
