// src/components/HLSPlayer.jsx
import { forwardRef, useEffect, useImperativeHandle, useState, useRef } from "react";
import Hls from "hls.js";

const HLSPlayer = forwardRef(({ src }, ref) => {
  const videoRef                          = useRef();
  const [levels, setLevels]               = useState([]);
  const [currentLevel, setCurrentLevel]   = useState(-1);
  const [hlsInstance, setHlsInstance]     = useState(null);

  useImperativeHandle(ref, () => ({
    seekTo(seconds) {
      const el = videoRef.current;
      if (!el) return;
      el.currentTime = Math.max(0, Number(seconds) || 0);
      el.play?.().catch(() => {});
    },
  }));

  useEffect(() => {
    if (!src) return;
    if (Hls.isSupported()) {
      const hls = new Hls();
      hls.loadSource(src);
      hls.attachMedia(videoRef.current);
      hls.on(Hls.Events.MANIFEST_PARSED, (_, data) => setLevels(data.levels));
      hls.on(Hls.Events.LEVEL_SWITCHED,  (_, data) => setCurrentLevel(data.level));
      setHlsInstance(hls);
      return () => hls.destroy();
    } else {
      videoRef.current.src = src;                                   //  for safari users 
    }
  }, [src]);

  const onQualityChange = (index) => {
    if (hlsInstance) { hlsInstance.currentLevel = index; setCurrentLevel(index); }
  };

  return (
    <div>
      <video ref={videoRef} controls className="w-full rounded-lg" />
      {levels.length > 0 && (
        <div className="mt-2 flex items-center gap-2">
          <span className="text-sm text-gray-500">Quality:</span>
          <select
            value={currentLevel}
            onChange={e => onQualityChange(parseInt(e.target.value))}
            className="text-sm border rounded px-2 py-1"
          >
            <option value="-1">Auto</option>
            {levels.map((level, i) => (
              <option key={i} value={i}>{level.height}p</option>
            ))}
          </select>
        </div>
      )}
    </div>
  );
});

export default HLSPlayer;