import { useCallback, useEffect, useState } from "react";
import type { ScreenshotMatch, ScreenshotRecord } from "../types";
import { api } from "../services/api";

export function useScreenshots() {
  const [screenshots, setScreenshots] = useState<ScreenshotRecord[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [matches, setMatches] = useState<ScreenshotMatch[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const rows = await api.screenshots();
      setScreenshots(rows);
      if (!selectedId && rows[0]) setSelectedId(rows[0].id);
    } finally {
      setLoading(false);
    }
  }, [selectedId]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (!selectedId) {
      setMatches([]);
      return;
    }
    void api.screenshotMatches(selectedId).then(setMatches);
  }, [selectedId]);

  async function upload(file: File) {
    setLoading(true);
    setMessage(null);
    try {
      const screenshot = await api.uploadScreenshot(file);
      setSelectedId(screenshot.id);
      await load();
      setMessage("Screenshot uploaded.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Upload failed");
    } finally {
      setLoading(false);
    }
  }

  async function analyze(id: string) {
    setLoading(true);
    setMessage(null);
    try {
      await api.analyzeScreenshot(id);
      const ranked = await api.matchScreenshot(id);
      setMatches(ranked);
      await load();
      setMessage("Screenshot analyzed and matched.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Analysis failed");
    } finally {
      setLoading(false);
    }
  }

  return { screenshots, selectedId, selected: screenshots.find((item) => item.id === selectedId) ?? null, matches, loading, message, setSelectedId, upload, analyze };
}
