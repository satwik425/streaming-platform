// src/pages/Upload.jsx
import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { videoApi } from "../api/VideoApi";
import './css/upload.css' 

const Upload = () => {
  const navigate                        = useNavigate();
  const [form, setForm]                 = useState({ title: "", description: "", isPaid: false });
  const [file, setFile]                 = useState(null);
  const [loading, setLoading]           = useState(false);
  const [error, setError]               = useState(null);
  const [submitted, setSubmitted]       = useState(false);
  const [dragOver, setDragOver]         = useState(false);
  const fileInputRef                    = useRef(null);
 
  const handleFile = (f) => {
    if (f && f.type.startsWith("video/")) setFile(f);
    else setError("Please select a valid video file");
  };
 
  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const f = e.dataTransfer.files[0];
    handleFile(f);
  };
 
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) { setError("Please select a video file"); return; }
    setLoading(true); setError(null);
    try {
      const formData = new FormData();
      formData.append("video",       file);
      formData.append("title",       form.title);
      formData.append("description", form.description);
      formData.append("isPaid",      form.isPaid);
      await videoApi.upload(formData);
      setSubmitted(true);
    } catch (err) {
      setError(err.response?.data?.message || "Upload failed. Please try again.");
    } finally { setLoading(false); }
  };
 
  const formatSize = (bytes) => {
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };
 
  if (submitted) return (
    <div className="upload-page">
      <div className="upload-success">
        <div className="upload-success__ring">
          <div className="upload-success__check">✓</div>
        </div>
        <h2 className="upload-success__heading">Upload received</h2>
        <p className="upload-success__body">
          Your video is being transcoded. It will be available shortly.
        </p>
        <button className="upload-btn upload-btn--primary" onClick={() => navigate("/")}>
          ← Back to library
        </button>
      </div>
    </div>
  );
 
  return (
    <div className="upload-page">
      
      <div className="upload-inner">
 
        <div className="upload-header">
          <p className="upload-header__eyebrow">Admin Panel</p>
          <h1 className="upload-header__title">Upload Video</h1>
          <p className="upload-header__sub">Add a new video to your streaming library</p>
        </div>
 
        <div className="upload-card">
          {error && (
            <div className="upload-error">
              <span>⚠</span> {error}
            </div>
          )}
 
          <div className="upload-form">
            {/* Title */}
            <div className="upload-field">
              <label className="upload-label">Title</label>
              <input
                type="text"
                placeholder="e.g. Introduction to React"
                value={form.title}
                onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                className="upload-input"
                required
              />
            </div>
 
            {/* Description */}
            <div className="upload-field">
              <label className="upload-label">Description</label>
              <textarea
                placeholder="What is this video about?"
                value={form.description}
                onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                rows={4}
                className="upload-input upload-input--textarea"
                required
              />
            </div>
 
            {/* Paid toggle */}
            <div
              className={`upload-toggle ${form.isPaid ? "upload-toggle--on" : ""}`}
              onClick={() => setForm(f => ({ ...f, isPaid: !f.isPaid }))}
            >
              <div className="upload-toggle__info">
                <span className="upload-toggle__label">Premium content</span>
                <span className="upload-toggle__hint">Subscribers only access</span>
              </div>
              <div className="upload-toggle__track">
                <div className="upload-toggle__thumb" />
              </div>
            </div>
 
            {/* Drop zone */}
            <div className="upload-field">
              <label className="upload-label">Video file</label>
              <div
                className={`upload-dropzone ${dragOver ? "upload-dropzone--active" : ""} ${file ? "upload-dropzone--filled" : ""}`}
                onDragOver={e => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="video/*"
                  style={{ display: "none" }}
                  onChange={e => handleFile(e.target.files[0])}
                />
                {file ? (
                  <div className="upload-dropzone__file">
                    <div className="upload-dropzone__file-icon">▶</div>
                    <div className="upload-dropzone__file-info">
                      <span className="upload-dropzone__file-name">{file.name}</span>
                      <span className="upload-dropzone__file-size">{formatSize(file.size)}</span>
                    </div>
                    <button
                      className="upload-dropzone__remove"
                      onClick={e => { e.stopPropagation(); setFile(null); }}
                    >
                      ✕
                    </button>
                  </div>
                ) : (
                  <div className="upload-dropzone__placeholder">
                    <div className="upload-dropzone__icon">↑</div>
                    <p className="upload-dropzone__text">
                      Drop your video here, or <span>browse</span>
                    </p>
                    <p className="upload-dropzone__hint">MP4, MOV, AVI, MKV supported</p>
                  </div>
                )}
              </div>
            </div>
 
            {/* Submit */}
            <button
              className={`upload-btn upload-btn--primary ${loading ? "upload-btn--loading" : ""}`}
              disabled={loading}
              onClick={handleSubmit}
            >
              {loading ? (
                <><span className="upload-btn__spinner" /> Uploading…</>
              ) : (
                "Upload video"
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
 

 
export default Upload;