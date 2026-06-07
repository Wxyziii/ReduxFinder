import { createReadStream } from "node:fs";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { prisma } from "../db/client";

const uploadsDir = path.resolve("uploads", "screenshots");

const featureRules: Array<[string, RegExp]> = [
  ["blue sky", /blue|sky/i],
  ["bright sky", /bright|sun|day/i],
  ["dark sky", /dark|night/i],
  ["smooth roads", /smooth|road/i],
  ["high contrast", /contrast|sharp/i],
  ["low contrast", /soft|muted/i],
  ["realistic lighting", /real|natural|lighting/i],
  ["heavy bloom", /bloom|glow/i],
  ["sharp image", /sharp|crisp/i],
  ["soft image", /soft|blur/i],
  ["saturated colors", /saturat|vivid|color/i],
  ["desaturated colors", /desaturat|washed/i],
  ["snow", /snow|winter/i],
  ["night", /night|dark/i],
  ["day", /day|sun|bright/i],
  ["clean UI/minimap", /ui|minimap|hud|clean/i]
];

function detectTags(text: string) {
  const tags = featureRules.filter(([, rule]) => rule.test(text)).map(([tag]) => tag);
  return tags.length ? Array.from(new Set(tags)) : ["manual check needed"];
}

function describe(tags: string[]) {
  if (tags.includes("manual check needed")) {
    return "Screenshot stored. Visual tags need manual review because no clear filename cues were detected.";
  }
  return `Detected visual cues: ${tags.join(", ")}.`;
}

function matchScore(screenshotTags: string[], findingTags: string[]) {
  const normalizedFindingTags = findingTags.map((tag) => tag.toLowerCase());
  let score = 20;
  for (const tag of screenshotTags) {
    const compact = tag.replace(/\s+/g, "-").toLowerCase();
    if (normalizedFindingTags.includes(tag.toLowerCase()) || normalizedFindingTags.includes(compact)) score += 25;
    if (tag.includes("sky") && normalizedFindingTags.some((findingTag) => findingTag.includes("blue"))) score += 15;
    if (tag.includes("roads") && normalizedFindingTags.some((findingTag) => findingTag.includes("smooth"))) score += 15;
    if (tag.includes("tracers") && normalizedFindingTags.some((findingTag) => findingTag.includes("tracer"))) score += 15;
  }
  return Math.max(0, Math.min(100, score));
}

export async function saveScreenshot(file: { filename: string; mimetype: string; buffer: Buffer }) {
  if (!file.mimetype.startsWith("image/")) throw new Error("Only image uploads are supported.");
  await mkdir(uploadsDir, { recursive: true });
  const safeName = file.filename.replace(/[^a-zA-Z0-9._-]/g, "_");
  const storedName = `${Date.now()}-${safeName}`;
  const filePath = path.join(uploadsDir, storedName);
  await writeFile(filePath, file.buffer);

  return prisma.screenshot.create({
    data: {
      filePath,
      originalName: file.filename
    }
  });
}

export async function listScreenshots() {
  return prisma.screenshot.findMany({ orderBy: { createdAt: "desc" } });
}

export async function getScreenshotFile(id: string) {
  const screenshot = await prisma.screenshot.findUnique({ where: { id } });
  if (!screenshot) return null;
  return { stream: createReadStream(screenshot.filePath), name: screenshot.originalName };
}

export async function analyzeScreenshot(id: string) {
  const screenshot = await prisma.screenshot.findUnique({ where: { id } });
  if (!screenshot) return null;
  const tags = detectTags(screenshot.originalName);
  return prisma.screenshot.update({
    where: { id },
    data: {
      visualDescription: describe(tags),
      tagsJson: JSON.stringify(tags)
    }
  });
}

export async function matchScreenshot(id: string) {
  const screenshot = await prisma.screenshot.findUnique({ where: { id } });
  if (!screenshot) return null;
  const analyzed = screenshot.tagsJson ? screenshot : await analyzeScreenshot(id);
  if (!analyzed) return null;
  const tags = JSON.parse(analyzed.tagsJson ?? "[]") as string[];

  await prisma.screenshotMatch.deleteMany({ where: { screenshotId: id } });
  const findings = await prisma.finding.findMany({ include: { invite: true }, take: 25 });
  const rows = findings
    .map((finding) => {
      const findingTags = JSON.parse(finding.tagsJson) as string[];
      const score = matchScore(tags, findingTags);
      return {
        finding,
        score,
        reason: score >= 60 ? `Shared visual tags with ${findingTags.join(", ")}.` : "Weak visual overlap; manual review recommended."
      };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 8);

  for (const row of rows) {
    await prisma.screenshotMatch.create({
      data: {
        screenshotId: id,
        findingId: row.finding.id,
        inviteId: row.finding.inviteId,
        score: row.score,
        reason: row.reason
      }
    });
  }

  return getScreenshotMatches(id);
}

export async function getScreenshotMatches(id: string) {
  return prisma.screenshotMatch.findMany({
    where: { screenshotId: id },
    include: { finding: { include: { invite: true, server: true } }, invite: true },
    orderBy: { score: "desc" }
  });
}
