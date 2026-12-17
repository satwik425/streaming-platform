// src/components/VideoCard.jsx
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import HLSPlayer from "./HLSPlayer";
import { videoApi } from "../api/VideoApi";
import { useAuthContext } from "../context/AuthContext";
import './videocard.css'

const VideoCard = ({ video, onDeleted }) => {
  const navigate                        = useNavigate();
  const { user, isAdmin }               = useAuthContext();
  const [expanded, setExpanded]         = useState(false);
  const [hlsUrl, setHlsUrl]             = useState(null);
  const [streamError, setStreamError]   = useState(null);
  const [deleting, setDeleting]         = useState(false);
  const [hovered, setHovered]           = useState(false);

  useEffect(() => {
     console.log(`[${video.title}] expanded=${expanded}, hlsUrl=${hlsUrl}`);
    if (!expanded || hlsUrl) return;
    videoApi.stream(video._id)
      .then(({ data }) => setHlsUrl(data.hlsUrl))
      .catch(err => setStreamError(err.response?.data?.message || "Could not load video"));
  }, [expanded]);

  const handleExpand = () => {
    if (!user) { navigate("/login"); return; }
    setExpanded(e => !e);
  };

  const handleDelete = async (e) => {
    e.stopPropagation();
    if (!window.confirm(`Delete "${video.title}"?`)) return;
    setDeleting(true);
    try {
      await videoApi.delete(video._id);
      onDeleted(video._id);
    } catch { alert("Failed to delete"); setDeleting(false); }
  };

  const formatDuration = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${String(s).padStart(2, "0")}`;
  };

  return (
    <div
      className="video-card"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
     

      {/* Thumbnail / Player */}
      <div className="video-card__thumb" onClick={handleExpand}>
        {expanded ? (
          <div onClick={e => e.stopPropagation()} className="video-card__player-wrap">
            {streamError
              ? <p className="video-card__error">⚠ {streamError}</p>
              : hlsUrl
                ? <HLSPlayer src={hlsUrl} />
                : <p className="video-card__loading">Loading stream…</p>
            }
          </div>
        ) : (
          <div className="video-card__thumb-inner">
            <div className="video-card__play-btn">
              <div className="video-card__play-icon" />
            </div>
          </div>
        )}

        {/* Admin status badge */}
        {isAdmin && video.status !== "ready" && (
          <span className={`video-card__badge ${
            video.status === "processing"
              ? "video-card__badge--status-processing"
              : "video-card__badge--status-error"
          }`}>
            {video.status}
          </span>
        )}

        {/* Paid badge */}
        {video.isPaid && (
          <span className="video-card__badge video-card__badge--paid">
            ✦ Premium
          </span>
        )}

        {/* Login overlay */}
        {!user && (
          <div className="video-card__overlay">
            <span className="video-card__overlay-icon">🔒</span>
            <span className="video-card__overlay-text">Sign in to watch</span>
          </div>
        )}
      </div>

      {/* Body */}
      <div className="video-card__body">
        <h3 className="video-card__title">{video.title}</h3>
        <p className="video-card__desc">{video.description}</p>
        <div className="video-card__meta">
          <span>{new Date(video.uploadedAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</span>
          {video.duration > 0 && (
            <span className="video-card__duration">{formatDuration(video.duration)}</span>
          )}
        </div>
      </div>

      {/* Admin controls */}
      <div className="video-card__divider" />
      <div className="video-card__actions">
        <button
          className="video-card__btn video-card__btn--watch"
          onClick={e => {
            e.stopPropagation();
            if (!user) { navigate("/login"); return; }
            navigate(`/watch/${video._id}`);
          }}
        >
          ✦ Watch &amp; Ask AI
        </button>
        {isAdmin && (
          <>
            <button
              className="video-card__btn video-card__btn--edit"
              onClick={e => { e.stopPropagation(); navigate(`/videos/${video._id}/edit`); }}
            >
              Edit
            </button>
            <button
              className="video-card__btn video-card__btn--delete"
              onClick={handleDelete}
              disabled={deleting}
            >
              {deleting ? "Deleting…" : "Delete"}
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default VideoCard;
