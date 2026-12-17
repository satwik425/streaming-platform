// src/pages/VideoPlayer.jsx
import { useEffect, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import HLSPlayer from "../component/HLSPlayer";
import AiProcessingStatus from "../component/ai/AiProcessingStatus";
import AiChatPanel from "../component/ai/AiChatPanel";
import { videoApi } from "../api/VideoApi";
import { useAiAssistant } from "../hooks/useAiAssistant";
import "./css/videoplayer.css";

const VideoPlayer = () => {
  const { id }              = useParams();
  const navigate            = useNavigate();
  const playerRef           = useRef(null);
  const [hlsUrl, setHlsUrl] = useState(null);
  const [video, setVideo]   = useState(null);
  const [error, setError]   = useState(null);

  useEffect(() => {
    setHlsUrl(null);
    setError(null);
    videoApi.stream(id)
      .then(({ data }) => {
        setHlsUrl(data.hlsUrl);
        if (data.video) setVideo(data.video);
      })
      .catch(err => setError(err.response?.data?.message || "Could not load video"));
  }, [id]);

  const {
    aiStatus,
    startingIndex,
    startIndexing,
    messages,
    isSending,
    send,
  } = useAiAssistant(id, Boolean(hlsUrl) && !error);

  return (
    <div className="player-page">
      <div className="player-workspace">
        {/* Left column: video player, metadata, and AI indexing status */}
        <div className="player-workspace__main">
          <div className="player-page__stage">
            <div className="player-page__stage-inner">
              {error ? (
                <div className="player-page__error">
                  <div className="player-page__error-icon">⚠</div>
                  <p className="player-page__error-msg">{error}</p>
                  <p className="player-page__error-hint">The video may not be available or you may not have access.</p>
                </div>
              ) : hlsUrl ? (
                <HLSPlayer ref={playerRef} src={hlsUrl} />
              ) : (
                <div className="player-page__skeleton">
                  <div className="player-page__skeleton-icon">▶</div>
                </div>
              )}
            </div>
          </div>

          {!error && (
            <div className="player-page__meta">
              <button className="player-page__back" onClick={() => navigate(-1)}>
                <span className="player-page__back-arrow">←</span> Back to library
              </button>

              {video ? (
                <>
                  <div className="player-page__title-row">
                    <h1 className="player-page__title">{video.title}</h1>
                    {video.isPaid && <span className="player-page__badge">✦ Premium</span>}
                  </div>
                  {video.description && (
                    <p className="player-page__desc">{video.description}</p>
                  )}
                  <div className="player-page__info-row">
                    {video.uploadedAt && (
                      <span className="player-page__info-item">
                        {new Date(video.uploadedAt).toLocaleDateString("en-US", {
                          month: "long", day: "numeric", year: "numeric"
                        })}
                      </span>
                    )}
                    {video.duration > 0 && (
                      <>
                        <div className="player-page__info-dot" />
                        <span className="player-page__info-item">
                          {Math.floor(video.duration / 60)}m {video.duration % 60}s
                        </span>
                      </>
                    )}
                  </div>
                </>
              ) : hlsUrl ? (
                <h1 className="player-page__title">Now playing</h1>
              ) : null}

              {hlsUrl && (
                <div className="player-page__ai-status">
                  <AiProcessingStatus
                    aiStatus={aiStatus}
                    startingIndex={startingIndex}
                    onIndex={startIndexing}
                  />
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right column: VidScope AI Q&A */}
        {!error && hlsUrl && (
          <div className="player-workspace__side">
            <AiChatPanel
              messages={messages}
              isSending={isSending}
              ready={aiStatus.status === "ready"}
              videoId={id}
              onSend={send}
              onSeek={(seconds) => playerRef.current?.seekTo(seconds)}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default VideoPlayer;
