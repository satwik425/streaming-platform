// src/pages/VideoPlayer.jsx
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import HLSPlayer from "../component/HLSPlayer";
import { videoApi } from "../api/VideoApi";
import './css/videoplayer.css'
 
const VideoPlayer = () => {
  const { id }                    = useParams();
  const navigate                  = useNavigate();
  const [hlsUrl, setHlsUrl]       = useState(null);
  const [video, setVideo]         = useState(null);
  const [error, setError]         = useState(null);
 
  useEffect(() => {
    videoApi.stream(id)
      .then(({ data }) => {
        setHlsUrl(data.hlsUrl);
        if (data.video) setVideo(data.video);
      })
      .catch(err => setError(err.response?.data?.message || "Could not load video"));
  }, [id]);
 
  return (
    <div className="player-page">
      
 
      {/* Player stage */}
      <div className="player-page__stage">
        <div className="player-page__stage-inner">
          {error ? (
            <div className="player-page__error">
              <div className="player-page__error-icon">⚠</div>
              <p className="player-page__error-msg">{error}</p>
              <p className="player-page__error-hint">The video may not be available or you may not have access.</p>
            </div>
          ) : hlsUrl ? (
            <HLSPlayer src={hlsUrl} />
          ) : (
            <div className="player-page__skeleton">
              <div className="player-page__skeleton-icon">▶</div>
            </div>
          )}
        </div>
      </div>
 
      {/* Metadata */}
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
        </div>
      )}
    </div>
  );
};
 
export default VideoPlayer;