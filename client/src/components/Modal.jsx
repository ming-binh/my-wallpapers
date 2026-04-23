import { Download, ExternalLink, Heart, Tag, X } from "lucide-react";
import { useEffect } from "react";
import { API_ROOT_URL } from "../config";

export default function Modal({ wallpaper, isFavorite, onClose, onToggleFavorite }) {
  useEffect(() => {
    const handleEsc = (event) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [onClose]);

  if (!wallpaper) {
    return null;
  }

  const downloadUrl = `${API_ROOT_URL}/api/download?url=${encodeURIComponent(wallpaper.image_url)}`;

  return (
    <div className="modal-backdrop" onClick={onClose} role="presentation">
      <section
        className="modal-panel"
        onClick={(event) => event.stopPropagation()}
        aria-modal="true"
        role="dialog"
      >
        <button
          type="button"
          className="modal-close"
          onClick={onClose}
          aria-label="Dong"
        >
          <X size={18} />
        </button>

        <div className="modal-media">
          <img src={wallpaper.image_url} alt={wallpaper.title} />
        </div>

        <div className="modal-info">
          <p className="eyebrow">Preview</p>
          <h2>Wallpaper preview</h2>
          <p className="modal-description">
            {wallpaper.primaryTag || "Wallpaper"} • {wallpaper.resolution || "Unknown size"} •{" "}
            {wallpaper.views ?? 0} lượt xem • {wallpaper.favorites ?? 0} lượt lưu
          </p>

          <div className="tag-list">
            {(wallpaper.tags || []).slice(0, 8).map((tag) => (
              <span key={tag} className="tag-pill">
                <Tag size={12} />
                {tag}
              </span>
            ))}
          </div>

          <div className="modal-actions">
            <button
              type="button"
              className={`primary-btn ${isFavorite ? "active" : ""}`}
              onClick={() => onToggleFavorite(wallpaper)}
            >
              <Heart size={16} fill={isFavorite ? "currentColor" : "none"} />
              {isFavorite ? "Đã lưu" : "Lưu yêu thích"}
            </button>
            <a
              className="secondary-btn"
              href={downloadUrl}
            >
              <Download size={16} />
              Tải ảnh gốc
            </a>
            <a
              className="secondary-btn"
              href={wallpaper.source_url}
              target="_blank"
              rel="noreferrer"
            >
              <ExternalLink size={16} />
              Trang nguồn
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
