import { Router } from "express";
import {
  getLecturesByChapter,
  getLectureById,
  createLecture,
  updateLecture,
  deleteLecture,
} from "../controllers/lectures.controller.js";

const router = Router();

router.get("/:chapterId", getLecturesByChapter);
router.get("/detail/:lectureId", getLectureById);

router.post("/", createLecture);
router.put("/:lectureId", updateLecture);
router.delete("/:lectureId", deleteLecture);

export default router;
