import { Download, Expand, Heart, Monitor, Star } from "lucide-react";
import { API_ROOT_URL } from "../config";

export default function WallpaperCard({
  wallpaper,
  isFavorite,
  onToggleFavorite,
  onOpenModal,
}) {
  const downloadUrl = `${API_ROOT_URL}/api/download?url=${encodeURIComponent(wallpaper.image_url)}`;

  return (
    <article className="wallpaper-card">
      <button
        type="button"
        className="card-preview"
        onClick={() => onOpenModal(wallpaper)}
      >
        <img
          src={wallpaper.thumb_url || wallpaper.image_url}
          alt={wallpaper.title}
          loading="lazy"
        />
        <div className="card-gradient" />
        <div className="card-meta">
          <span>
            <Monitor size={14} />
            {wallpaper.resolution || "Unknown"}
          </span>
          <span>
            <Star size={14} />
            {wallpaper.favorites ?? 0}
          </span>
        </div>
        <div className="card-content">
          <p>{wallpaper.title || wallpaper.primaryTag || "Curated wallpaper"}</p>
        </div>
      </button>

      <div className="card-actions">
        <button
          type="button"
          className={`circle-btn ${isFavorite ? "active" : ""}`}
          onClick={() => onToggleFavorite(wallpaper)}
          aria-label={isFavorite ? "Bo yeu thich" : "Them vao yeu thich"}
          title={isFavorite ? "Bỏ yêu thích" : "Thêm yêu thích"}
        >
          <Heart size={16} fill={isFavorite ? "currentColor" : "none"} />
        </button>
        <button
          type="button"
          className="circle-btn"
          onClick={() => onOpenModal(wallpaper)}
          aria-label="Xem chi tiet"
          title="Xem chi tiết"
        >
          <Expand size={16} />
        </button>
        <a
          className="circle-btn"
          href={downloadUrl}
          aria-label="Mo anh goc"
          title="Tai anh"
        >
          <Download size={16} />
        </a>
      </div>
    </article>
  );
}
