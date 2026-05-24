import type { Request, Response } from "express";
import { readFile } from "fs/promises";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const dataPath = (file: string) => join(__dirname, "data", file);

const loadJSON = async <T>(file: string): Promise<T> => {
  const raw = await readFile(dataPath(file), "utf-8");
  return JSON.parse(raw) as T;
};

interface Subject {
  id: string;
  batchId: string;
  name: string;
  icon: string;
  totalChapters: number;
  color: string;
}

export async function getSubjectsByBatch(req: Request, res: Response) {
  const { batchId } = req.params;
  const subjects = await loadJSON<Subject[]>("subjects.json");
  const filtered = subjects.filter((s) => s.batchId === batchId);
  if (filtered.length === 0) {
    res.status(404).json({ success: false, message: `No subjects found for batch '${batchId}'` });
    return;
  }
  res.json({
    success: true,
    batchId,
    count: filtered.length,
    data: filtered,
  });
}

export async function getSubjectById(req: Request, res: Response) {
  const { subjectId } = req.params;
  const subjects = await loadJSON<Subject[]>("subjects.json");
  const subject = subjects.find((s) => s.id === subjectId);
  if (!subject) {
    res.status(404).json({ success: false, message: `Subject '${subjectId}' not found` });
    return;
  }
  res.json({ success: true, data: subject });
}
