import type { Request, Response } from "express";
import { createReadStream } from "fs";
import { readFile } from "fs/promises";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const dataPath = (file: string) => join(__dirname, "data", file);

const loadJSON = async <T>(file: string): Promise<T> => {
  const raw = await readFile(dataPath(file), "utf-8");
  return JSON.parse(raw) as T;
};

interface Batch {
  id: string;
  name: string;
  description: string;
  thumbnail: string;
  totalSubjects: number;
  totalStudents: number;
}

export async function getAllBatches(req: Request, res: Response) {
  const batches = await loadJSON<Batch[]>("batches.json");
  res.json({
    success: true,
    count: batches.length,
    data: batches,
  });
}

export async function getBatchById(req: Request, res: Response) {
  const { batchId } = req.params;
  const batches = await loadJSON<Batch[]>("batches.json");
  const batch = batches.find((b) => b.id === batchId);
  if (!batch) {
    res.status(404).json({ success: false, message: `Batch '${batchId}' not found` });
    return;
  }
  res.json({ success: true, data: batch });
}
