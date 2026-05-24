import type { Request, Response } from "express";
import { readFile, writeFile } from "fs/promises";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import { randomUUID } from "crypto";

const __dirname = dirname(fileURLToPath(import.meta.url));
const dataPath = (file: string) => join(__dirname, "data", file);

const loadJSON = async <T>(file: string): Promise<T> => {
  const raw = await readFile(dataPath(file), "utf-8");
  return JSON.parse(raw) as T;
};

const saveJSON = async <T>(file: string, data: T): Promise<void> => {
  await writeFile(dataPath(file), JSON.stringify(data, null, 2), "utf-8");
};

interface Lecture {
  id: string;
  chapterId: string;
  order: number;
  title: string;
  teacher: string;
  duration: string;
  thumbnail: string;
  videoUrl: string;
  notesUrl: string;
  isPreview: boolean;
  views: number;
}

export async function getLecturesByChapter(req: Request, res: Response) {
  const { chapterId } = req.params;
  const lectures = await loadJSON<Lecture[]>("lectures.json");
  const filtered = lectures
    .filter((l) => l.chapterId === chapterId)
    .sort((a, b) => a.order - b.order);
  if (filtered.length === 0) {
    res.status(404).json({ success: false, message: `No lectures found for chapter '${chapterId}'` });
    return;
  }
  res.json({
    success: true,
    chapterId,
    count: filtered.length,
    data: filtered,
  });
}

export async function getLectureById(req: Request, res: Response) {
  const { lectureId } = req.params;
  const lectures = await loadJSON<Lecture[]>("lectures.json");
  const lecture = lectures.find((l) => l.id === lectureId);
  if (!lecture) {
    res.status(404).json({ success: false, message: `Lecture '${lectureId}' not found` });
    return;
  }
  res.json({ success: true, data: lecture });
}

export async function createLecture(req: Request, res: Response) {
  const { chapterId, title, teacher, duration, thumbnail, videoUrl, notesUrl, isPreview } =
    req.body as Partial<Lecture>;

  if (!chapterId || !title || !teacher || !duration || !videoUrl) {
    res.status(400).json({
      success: false,
      message: "Missing required fields: chapterId, title, teacher, duration, videoUrl",
    });
    return;
  }

  const lectures = await loadJSON<Lecture[]>("lectures.json");
  const existingInChapter = lectures.filter((l) => l.chapterId === chapterId);
  const newLecture: Lecture = {
    id: `lec-${randomUUID().slice(0, 8)}`,
    chapterId,
    order: existingInChapter.length + 1,
    title,
    teacher,
    duration,
    thumbnail: thumbnail ?? "https://placehold.co/640x360/1a1a2e/e94560?text=New+Lecture",
    videoUrl,
    notesUrl: notesUrl ?? "",
    isPreview: isPreview ?? false,
    views: 0,
  };

  lectures.push(newLecture);
  await saveJSON("lectures.json", lectures);

  res.status(201).json({ success: true, message: "Lecture created successfully", data: newLecture });
}

export async function updateLecture(req: Request, res: Response) {
  const { lectureId } = req.params;
  const lectures = await loadJSON<Lecture[]>("lectures.json");
  const index = lectures.findIndex((l) => l.id === lectureId);

  if (index === -1) {
    res.status(404).json({ success: false, message: `Lecture '${lectureId}' not found` });
    return;
  }

  const updatable = ["title", "teacher", "duration", "thumbnail", "videoUrl", "notesUrl", "isPreview"] as const;
  const updates = req.body as Partial<Lecture>;
  const updated = { ...lectures[index] };

  for (const key of updatable) {
    if (updates[key] !== undefined) {
      (updated as Record<string, unknown>)[key] = updates[key];
    }
  }

  lectures[index] = updated;
  await saveJSON("lectures.json", lectures);

  res.json({ success: true, message: "Lecture updated successfully", data: updated });
}

export async function deleteLecture(req: Request, res: Response) {
  const { lectureId } = req.params;
  const lectures = await loadJSON<Lecture[]>("lectures.json");
  const index = lectures.findIndex((l) => l.id === lectureId);

  if (index === -1) {
    res.status(404).json({ success: false, message: `Lecture '${lectureId}' not found` });
    return;
  }

  const [removed] = lectures.splice(index, 1);
  await saveJSON("lectures.json", lectures);

  res.json({ success: true, message: "Lecture deleted successfully", data: removed });
}
