// src/pages/Edit.jsx
import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { videoApi } from "../api/videoApi";
import './css/edit.css'

const Edit = () => {
  const { id }     = useParams();
  const navigate   = useNavigate();

  const [form, setForm]         = useState({ title: "", description: "" });
  const [loading, setLoading]   = useState(false);
  const [fetching, setFetching] = useState(true);
  const [error, setError]       = useState(null);
  const [success, setSuccess]   = useState(false);

  useEffect(() => {
    videoApi.getAll()
      .then(({ data }) => {
        const video = data.videos.find(v => v._id === id);
        if (!video) { setError("Video not found"); return; }
        setForm({ title: video.title, description: video.description });
      })
      .catch(() => setError("Could not load video"))
      .finally(() => setFetching(false));
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); setError(null);
    try {
      await videoApi.edit(id, form);
      setSuccess(true);
      setTimeout(() => navigate("/"), 1500);
    } catch (err) {
      setError(err.response?.data?.message || "Update failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="edit-page">
      

      {fetching ? (
        <div className="edit-skeleton">
          <div className="edit-skeleton__line edit-skeleton__line--short" />
          <div className="edit-skeleton__line edit-skeleton__line--full" style={{ height: "40px", borderRadius: "10px" }} />
          <div className="edit-skeleton__block" />
          <div style={{ display: "flex", gap: "10px" }}>
            <div className="edit-skeleton__line edit-skeleton__line--full" style={{ height: "44px", borderRadius: "11px" }} />
            <div className="edit-skeleton__line edit-skeleton__line--full" style={{ height: "44px", borderRadius: "11px" }} />
          </div>
        </div>
      ) : (
        <div className="edit-card">
          {/* Header */}
          <div className="edit-card__header">
            <button className="edit-card__back" onClick={() => navigate("/")}>←</button>
            <div className="edit-card__title-group">
              <span className="edit-card__eyebrow">Admin Panel</span>
              <h1 className="edit-card__title">Edit Video</h1>
            </div>
          </div>

          {/* Success alert */}
          {success && (
            <div className="edit-alert edit-alert--success">
              <span className="edit-alert__icon">✓</span>
              Video updated — redirecting to library…
            </div>
          )}

          {/* Error alert */}
          {error && (
            <div className="edit-alert edit-alert--error">
              <span className="edit-alert__icon">⚠</span>
              {error}
            </div>
          )}

          <div className="edit-form">
            {/* Title field */}
            <div className="edit-field">
              <label className="edit-label">Title</label>
              <input
                type="text"
                value={form.title}
                onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                className="edit-input"
                placeholder="Enter video title"
                maxLength={120}
                required
              />
              <div className="edit-field__footer">
                <span className={`edit-field__count ${form.title.length > 100 ? "edit-field__count--warn" : ""}`}>
                  {form.title.length} / 120
                </span>
              </div>
            </div>

            {/* Description field */}
            <div className="edit-field">
              <label className="edit-label">Description</label>
              <textarea
                value={form.description}
                onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                rows={5}
                className="edit-input edit-input--textarea"
                placeholder="Describe what this video covers…"
                maxLength={600}
                required
              />
              <div className="edit-field__footer">
                <span className={`edit-field__count ${form.description.length > 500 ? "edit-field__count--warn" : ""}`}>
                  {form.description.length} / 600
                </span>
              </div>
            </div>

            <div className="edit-divider" />

            {/* Actions */}
            <div className="edit-actions">
              <button
                className="edit-btn edit-btn--cancel"
                onClick={() => navigate("/")}
                disabled={loading}
              >
                Cancel
              </button>
              <button
                className="edit-btn edit-btn--save"
                disabled={loading || success}
                onClick={handleSubmit}
              >
                {loading
                  ? <><span className="edit-btn__spinner" /> Saving…</>
                  : "Save changes"
                }
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Edit;