import ReactPlayer from "react-player";

export default function VideoPlayer({ youtubeUrl, localVideoUrl }) {
  return (
    <div style={{
      aspectRatio: "16/9",
      borderRadius: 12,
      overflow: "hidden",
      boxShadow: "0 4px 12px rgba(0,0,0,0.10)",
      background: "#f8f9fa"
    }}>
      {youtubeUrl ? (
        <ReactPlayer url={youtubeUrl} width="100%" height="100%" controls />
      ) : localVideoUrl ? (
        <ReactPlayer url={localVideoUrl} width="100%" height="100%" controls />
      ) : (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100%", color: "#6c757d" }}>No video available</div>
      )}
    </div>
  );
}
