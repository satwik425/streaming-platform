// src/pages/Home.jsx
import { useEffect, useState } from "react";
import VideoCard from "../component/VideoCard";
import { videoApi } from "../api/VideoApi";
import './css/home.css'
 
const Home = () => {
  const [videos, setVideos]   = useState([]);
  const [loading, setLoading] = useState(true);
 
  useEffect(() => {
    videoApi.getAll()
      .then(({ data }) => setVideos(data.videos))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);
 
  const handleDeleted = (id) => setVideos(prev => prev.filter(v => v._id !== id));
 
  return (
    <div className="home-page">
     
 
      <div className="home-page__inner">
        {loading ? (
          <div className="home-page__skeleton-grid">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="home-page__skeleton" />
            ))}
          </div>
        ) : videos.length === 0 ? (
          <div className="home-page__empty">
            <div className="home-page__empty-icon">▶</div>
            <p className="home-page__empty-text">No videos uploaded yet.</p>
          </div>
        ) : (
          <div className="home-page__grid">
            {videos.map(video => (
              <VideoCard key={video._id} video={video} onDeleted={handleDeleted} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
 
export default Home;