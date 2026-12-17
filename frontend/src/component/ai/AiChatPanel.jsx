import { useEffect, useRef, useState } from "react";
import { videoApi } from "../../api/videoApi";
import { formatTime } from "../../utils/formatTime";

const SUGGESTED_QUESTIONS = [
  "Summarize the main points of this video.",
  "What topics does the speaker cover?",
  "What diagram or slide is shown in the video?",
  "Where does the speaker give an example?",
];

function TimestampChip({ seconds, onSeek }) {
  return (
    <button type="button" onClick={() => onSeek(seconds)} className="ai-chip" title="Jump to this moment">
      {formatTime(seconds)}
    </button>
  );
}

function AuthenticatedFrameImg({ videoId, frameId, alt }) {
  const [src, setSrc] = useState(null);

  useEffect(() => {
    let active = true;
    let objectUrl = null;
    videoApi
      .fetchAiFrame(videoId, frameId)
      .then(({ data }) => {
        if (!active) return;
        objectUrl = URL.createObjectURL(data);
        setSrc(objectUrl);
      })
      .catch(() => {});

    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [videoId, frameId]);

  if (!src) {
    return <div className="ai-frame-card__img" style={{ background: "#141414" }} />;
  }

  return <img src={src} alt={alt} loading="lazy" className="ai-frame-card__img" />;
}

function ChatMessage({ message, videoId, onSeek }) {
  const isUser = message.role === "user";
  const frames = message.frames || [];
  const evidence = message.evidence || [];

  return (
    <div className={`ai-msg ${isUser ? "ai-msg--user" : "ai-msg--assistant"}`}>
      <div
        className={`ai-msg__bubble ${
          isUser
            ? "ai-msg__bubble--user"
            : message.status === "error"
              ? "ai-msg__bubble--error"
              : "ai-msg__bubble--assistant"
        }`}
      >
        <p className="ai-msg__text">{message.content}</p>

        {frames.length > 0 && (
          <div className="ai-evidence">
            <p className="ai-evidence__heading">Visual evidence</p>
            <div className="ai-frames-grid">
              {frames.map((f) => (
                <div
                  key={f.frameId}
                  onClick={() => onSeek(f.timestamp)}
                  title="Jump to this moment"
                  className="ai-frame-card"
                >
                  <AuthenticatedFrameImg
                    videoId={videoId}
                    frameId={f.frameId}
                    alt={`Frame at ${formatTime(f.timestamp)}`}
                  />
                  <div className="ai-frame-card__footer">
                    <TimestampChip seconds={f.timestamp} onSeek={onSeek} />
                    <span className="ai-frame-card__tag">
                      {f.match === "timestamp" ? "requested time" : "visual match"}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {evidence.length > 0 && (
          <div className="ai-evidence">
            <p className="ai-evidence__heading">Transcript evidence</p>
            <div className="ai-transcript-list">
              {evidence.map((e) => (
                <div key={e.chunkId} className="ai-transcript-card">
                  <TimestampChip seconds={e.start} onSeek={onSeek} />
                  <p className="ai-transcript-card__text">“{e.text}”</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function AiChatPanel({ messages, isSending, ready, videoId, onSend, onSeek }) {
  const [question, setQuestion] = useState("");
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isSending]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!question.trim() || !ready || isSending) return;
    onSend(question);
    setQuestion("");
  };

  return (
    <aside className="ai-panel">
      <div className="ai-panel__header">
        <div>
          <span className="ai-panel__eyebrow">✦ VidScope AI</span>
          <h2 className="ai-panel__title">Ask about this video</h2>
        </div>
        <span className={`ai-panel__pill ${ready ? "ai-panel__pill--ready" : ""}`}>
          {ready ? "Online" : "Waiting"}
        </span>
      </div>

      <div className="ai-panel__messages">
        {messages.length === 0 && (
          <div className="ai-panel__empty">
            <p className="ai-panel__hint">
              {ready
                ? "Ask anything about what is spoken or shown on screen. Click any timestamp or frame to seek the player."
                : "Analyze the video first to unlock multimodal transcript and visual frame Q&A."}
            </p>
            <div className="ai-suggestions">
              {SUGGESTED_QUESTIONS.map((q) => (
                <button
                  key={q}
                  type="button"
                  disabled={!ready || isSending}
                  onClick={() => onSend(q)}
                  className="ai-suggestion-btn"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((m) => (
          <ChatMessage key={m.id} message={m} videoId={videoId} onSeek={onSeek} />
        ))}

        {isSending && <p className="ai-panel__thinking">Searching transcript &amp; frames…</p>}
        <div ref={endRef} />
      </div>

      <form onSubmit={handleSubmit} className="ai-composer">
        <input
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          disabled={!ready || isSending}
          placeholder={ready ? "Ask about what's said or shown…" : "Index video to enable AI chat"}
          className="ai-composer__input"
        />
        <button type="submit" disabled={!ready || isSending || !question.trim()} className="ai-composer__submit">
          {isSending ? "…" : "Ask"}
        </button>
      </form>
    </aside>
  );
}
