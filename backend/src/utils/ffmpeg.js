const ffmpeg =require("fluent-ffmpeg");
const ffmpegStatic=require("ffmpeg-static");
const fs = require('fs');
ffmpeg.setFfmpegPath(ffmpegStatic);

function transcodeToHLS(inputPath, outputDir, resolution) {
  const { width, height, label } = resolution;


  if (!fs.existsSync(inputPath)) {
    return Promise.reject(new Error(`Input file not found: ${inputPath}`));
  }
  console.log('📂 ffmpeg reading from:', inputPath);

  return new Promise((resolve, reject) => {
    ffmpeg()
      .input(inputPath)   
      .videoCodec('libx264')
      .audioCodec('aac')
      .addOption('-crf', '23')
      .addOption('-vf', `scale=-2:${height}`)  
      .addOption('-hls_time', '6')
      .addOption('-hls_playlist_type', 'vod')
      .addOption('-hls_segment_filename', `${outputDir}/${label}_%03d.ts`)
      .output(`${outputDir}/${label}.m3u8`)
      .on('progress', (p) => console.log(`${label}: ${p.percent?.toFixed(1)}%`))
      .on('end', resolve)
      .on('error', (err, stdout, stderr) => {
        console.error(`❌ ffmpeg stderr:\n`, stderr);
        reject(err);
      })
      .run();
  });
}

module.exports=transcodeToHLS
