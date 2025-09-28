import { promises as fs } from "node:fs";

export async function loadJson(path: string) {
    const raw = await fs.readFile(path, "utf-8");
    return JSON.parse(raw);
}
