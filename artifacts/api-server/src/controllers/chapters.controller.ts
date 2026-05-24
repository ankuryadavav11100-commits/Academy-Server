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

interface Chapter {
  id: string;
  subjectId: string;
  order: number;
  name: string;
  totalLectures: number;
}

export async function getChaptersBySubject(req: Request, res: Response) {
  const { subjectId } = req.params;
  const chapters = await loadJSON<Chapter[]>("chapters.json");
  const filtered = chapters
    .filter((c) => c.subjectId === subjectId)
    .sort((a, b) => a.order - b.order);
  if (filtered.length === 0) {
    res.status(404).json({ success: false, message: `No chapters found for subject '${subjectId}'` });
    return;
  }
  res.json({
    success: true,
    subjectId,
    count: filtered.length,
    data: filtered,
  });
}

export async function getChapterById(req: Request, res: Response) {
  const { chapterId } = req.params;
  const chapters = await loadJSON<Chapter[]>("chapters.json");
  const chapter = chapters.find((c) => c.id === chapterId);
  if (!chapter) {
    res.status(404).json({ success: false, message: `Chapter '${chapterId}' not found` });
    return;
  }
  res.json({ success: true, data: chapter });
}
