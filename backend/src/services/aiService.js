const path = require("path");

function getAiApiBase() {
  const base = (process.env.AI_SERVICE_URL || "http://localhost:8000").replace(/\/+$/, "");
  return `${base}/api/v1`;
}

async function parseError(res) {
  let detail = `AI service request failed (${res.status})`;
  try {
    const body = await res.json();
    detail = body.detail || body.message || detail;
  } catch {
    // ignore JSON parse failure
  }
  const err = new Error(detail);
  err.status = res.status;
  return err;
}

async function requestJson(endpoint, options = {}, timeoutMs = 15000) {
  const res = await fetch(`${getAiApiBase()}${endpoint}`, {
    ...options,
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!res.ok) {
    throw await parseError(res);
  }
  if (res.status === 204) return null;
  return res.json();
}

/**
 * Registers a video with the VidScope AI service for transcript & visual indexing.
 */
async function ingestVideo({ videoId, localPath, sourceUrl, filename, force = false }) {
  return requestJson(
    "/videos/ingest",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        video_id: String(videoId),
        local_path: localPath || null,
        source_url: sourceUrl || null,
        filename: filename || (localPath ? path.basename(localPath) : "video.mp4"),
        force,
      }),
    },
    30000
  );
}

/**
 * Fetches indexing progress from VidScope AI, returning a not_indexed state if unknown.
 */
async function getStatus(videoId) {
  const res = await fetch(`${getAiApiBase()}/videos/${encodeURIComponent(videoId)}/status`, {
    signal: AbortSignal.timeout(10000),
  });
  if (res.status === 404) {
    return {
      video_id: String(videoId),
      indexed: false,
      status: "not_indexed",
      stage: null,
      progress: 0,
      error_code: null,
      visual_status: "pending",
    };
  }
  if (!res.ok) {
    throw await parseError(res);
  }
  const data = await res.json();
  return { ...data, indexed: true };
}

/**
 * Sends a multimodal Q&A prompt for an indexed video.
 */
async function chat(videoId, { question, conversationId }) {
  return requestJson(
    `/videos/${encodeURIComponent(videoId)}/chat`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        question,
        conversation_id: conversationId || null,
      }),
    },
    90000
  );
}

/**
 * Fetches an extracted keyframe JPEG from VidScope AI.
 */
async function fetchFrame(videoId, frameFile) {
  const res = await fetch(
    `${getAiApiBase()}/videos/${encodeURIComponent(videoId)}/frames/${encodeURIComponent(frameFile)}`,
    { signal: AbortSignal.timeout(15000) }
  );
  if (!res.ok) {
    throw await parseError(res);
  }
  const arrayBuffer = await res.arrayBuffer();
  return Buffer.from(arrayBuffer);
}

/**
 * Deletes AI indexes, frames, and chat history for a video (best-effort).
 */
async function deleteVideo(videoId) {
  const res = await fetch(`${getAiApiBase()}/videos/${encodeURIComponent(videoId)}`, {
    method: "DELETE",
    signal: AbortSignal.timeout(10000),
  });
  if (res.status === 404 || res.status === 204 || res.ok) {
    return;
  }
  throw await parseError(res);
}

module.exports = {
  ingestVideo,
  getStatus,
  chat,
  fetchFrame,
  deleteVideo,
};
