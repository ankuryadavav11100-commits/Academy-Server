import { Router } from "express";
import { getAllBatches, getBatchById } from "../controllers/batches.controller.js";

const router = Router();

router.get("/", getAllBatches);
router.get("/:batchId", getBatchById);

export default router;
