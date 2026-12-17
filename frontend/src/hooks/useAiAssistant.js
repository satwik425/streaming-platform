import { useCallback, useEffect, useRef, useState } from "react";
import { videoApi } from "../api/VideoApi";

const INITIAL_STATUS = {
  indexed: false,
  status: "checking",
  stage: null,
  progress: 0,
  errorCode: null,
  visualStatus: "pending",
  serviceError: null,
};

export function useAiAssistant(videoId, enabled = true) {
  const [aiStatus, setAiStatus] = useState(INITIAL_STATUS);
  const [startingIndex, setStartingIndex] = useState(false);
  const [messages, setMessages] = useState([]);
  const [isSending, setIsSending] = useState(false);
  const conversationId = useRef(crypto.randomUUID());

  const fetchStatus = useCallback(async () => {
    if (!videoId || !enabled) return null;
    try {
      const { data } = await videoApi.getAiStatus(videoId);
      const next = {
        indexed: Boolean(data.indexed),
        status: data.status || "not_indexed",
        stage: data.stage || null,
        progress: data.progress || 0,
        errorCode: data.error_code || null,
        visualStatus: data.visual_status || "pending",
        serviceError: null,
      };
      setAiStatus(next);
      return next;
    } catch (err) {
      const msg = err.response?.data?.message || "VidScope AI service unavailable";
      setAiStatus((prev) => ({
        ...prev,
        status: prev.status === "checking" ? "unavailable" : prev.status,
        serviceError: msg,
      }));
      return null;
    }
  }, [videoId, enabled]);

  useEffect(() => {
    if (!videoId || !enabled) return;
    setAiStatus(INITIAL_STATUS);
    setMessages([]);
    conversationId.current = crypto.randomUUID();
    fetchStatus();
  }, [videoId, enabled, fetchStatus]);

  useEffect(() => {
    if (!videoId || !enabled) return;
    const busy =
      aiStatus.status === "queued" ||
      aiStatus.status === "processing" ||
      (aiStatus.status === "ready" && aiStatus.visualStatus === "processing");
    if (!busy) return;

    const timer = setTimeout(() => {
      fetchStatus();
    }, 1500);
    return () => clearTimeout(timer);
  }, [videoId, enabled, aiStatus.status, aiStatus.visualStatus, aiStatus.progress, fetchStatus]);

  const startIndexing = useCallback(
    async (force = false) => {
      if (!videoId || startingIndex) return;
      setStartingIndex(true);
      try {
        await videoApi.indexAi(videoId, force);
        setAiStatus((prev) => ({
          ...prev,
          indexed: true,
          status: "queued",
          stage: null,
          progress: 0,
          errorCode: null,
          visualStatus: "pending",
          serviceError: null,
        }));
      } catch (err) {
        const msg = err.response?.data?.message || "Could not start AI indexing";
        setAiStatus((prev) => ({ ...prev, serviceError: msg }));
      } finally {
        setStartingIndex(false);
      }
    },
    [videoId, startingIndex]
  );

  const send = useCallback(
    async (question) => {
      const q = question.trim();
      if (!q || isSending || aiStatus.status !== "ready") return;
      const add = (m) =>
        setMessages((prev) => [
          ...prev,
          { id: crypto.randomUUID(), createdAt: Date.now(), evidence: [], frames: [], ...m },
        ]);
      add({ role: "user", content: q });
      setIsSending(true);
      try {
        const { data } = await videoApi.askAi(videoId, q, conversationId.current);
        add({
          role: "assistant",
          content: data.answer,
          status: data.status,
          evidence: (data.evidence || []).map((e) => ({
            chunkId: e.chunk_id,
            start: e.start_seconds,
            end: e.end_seconds,
            text: e.text,
          })),
          frames: (data.visual_evidence || []).map((f) => ({
            frameId: f.frame_id,
            timestamp: f.timestamp_seconds,
            match: f.match,
            text: f.nearby_text,
          })),
        });
      } catch (err) {
        add({
          role: "assistant",
          content: err.response?.data?.message || err.message || "Failed to get AI answer",
          status: "error",
        });
      } finally {
        setIsSending(false);
      }
    },
    [videoId, isSending, aiStatus.status]
  );

  return {
    aiStatus,
    startingIndex,
    startIndexing,
    messages,
    isSending,
    send,
  };
}
