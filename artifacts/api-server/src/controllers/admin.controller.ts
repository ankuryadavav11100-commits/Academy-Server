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

export async function getStats(req: Request, res: Response) {
  const [batches, subjects, chapters, lectures] = await Promise.all([
    loadJSON<unknown[]>("batches.json"),
    loadJSON<unknown[]>("subjects.json"),
    loadJSON<unknown[]>("chapters.json"),
    loadJSON<unknown[]>("lectures.json"),
  ]);

  res.json({
    success: true,
    data: {
      platform: "TECH ACADEMY",
      totalBatches: batches.length,
      totalSubjects: subjects.length,
      totalChapters: chapters.length,
      totalLectures: lectures.length,
      generatedAt: new Date().toISOString(),
    },
  });
}
