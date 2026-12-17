const STAGES = {
  probing: "Inspecting video",
  extracting_audio: "Extracting audio",
  transcribing: "Transcribing speech",
  indexing: "Building search index",
};

const ERRORS = {
  ffmpeg_not_installed: "FFmpeg is not installed on the AI server.",
  invalid_media: "This video could not be decoded for AI analysis.",
  no_audio_stream: "This video has no audio track for transcription.",
  audio_extraction_failed: "Could not extract audio from this video.",
  no_speech_detected: "No speech was detected in this video.",
};

export default function AiProcessingStatus({ aiStatus, startingIndex, onIndex }) {
  const { status, stage, progress, errorCode, visualStatus, serviceError } = aiStatus;

  if (status === "checking") {
    return (
      <div className="ai-status-card">
        <p className="ai-status-card__muted">Checking VidScope AI index…</p>
      </div>
    );
  }

  if (status === "unavailable") {
    return (
      <div className="ai-status-card ai-status-card--warn">
        <div className="ai-status-card__row">
          <div>
            <p className="ai-status-card__title">VidScope AI offline</p>
            <p className="ai-status-card__muted">{serviceError || "Start the VidScope AI service to enable video Q&A."}</p>
          </div>
          <button className="ai-btn ai-btn--ghost" onClick={() => onIndex(false)} disabled={startingIndex}>
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (status === "not_indexed") {
    return (
      <div className="ai-status-card">
        <div className="ai-status-card__row">
          <div>
            <p className="ai-status-card__title">✦ VidScope AI Ready to Analyze</p>
            <p className="ai-status-card__muted">
              Index speech transcripts and visual keyframes to ask questions with timestamped evidence.
            </p>
          </div>
          <button className="ai-btn ai-btn--gold" onClick={() => onIndex(false)} disabled={startingIndex}>
            {startingIndex ? "Starting…" : "Analyze Video"}
          </button>
        </div>
        {serviceError && <p className="ai-status-card__error">{serviceError}</p>}
      </div>
    );
  }

  if (status === "ready") {
    const visualLabel =
      visualStatus === "ready"
        ? "Visual frame search ready"
        : visualStatus === "failed"
          ? "Visual search unavailable (transcript Q&A active)"
          : "Indexing video frames for visual search…";

    return (
      <div className="ai-status-card ai-status-card--ready">
        <div className="ai-status-card__row">
          <div>
            <p className="ai-status-card__ok">● Transcript &amp; search index ready</p>
            <p className={visualStatus === "failed" ? "ai-status-card__warn-text" : "ai-status-card__muted"}>
              {visualLabel}
            </p>
          </div>
          <button className="ai-btn ai-btn--ghost" onClick={() => onIndex(true)} disabled={startingIndex}>
            {startingIndex ? "Reindexing…" : "Reindex"}
          </button>
        </div>
      </div>
    );
  }

  if (status === "failed") {
    return (
      <div className="ai-status-card ai-status-card--error">
        <div className="ai-status-card__row">
          <div>
            <p className="ai-status-card__error">{ERRORS[errorCode] || "AI indexing failed for this video."}</p>
            {serviceError && <p className="ai-status-card__muted">{serviceError}</p>}
          </div>
          <button className="ai-btn ai-btn--gold" onClick={() => onIndex(true)} disabled={startingIndex}>
            {startingIndex ? "Retrying…" : "Retry AI"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="ai-status-card">
      <div className="ai-status-card__progress-track">
        <div className="ai-status-card__progress-fill" style={{ width: `${progress}%` }} />
      </div>
      <div className="ai-status-card__row" style={{ marginTop: 8 }}>
        <p className="ai-status-card__muted">{STAGES[stage] || "Queued for AI analysis"}…</p>
        <span className="ai-status-card__pct">{progress}%</span>
      </div>
    </div>
  );
}
