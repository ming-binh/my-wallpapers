import { Search, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Modal from "./components/Modal";
import WallpaperCard from "./components/WallpaperCard";
import { useFavorites } from "./hooks/useFavorites";
import { useModal } from "./hooks/useModal";
import "./Home.css";

const SORTERS = [
  { value: "recent", label: "Mới lưu" },
  { value: "title", label: "Tên A-Z" },
  { value: "popular", label: "Nhiều lượt lưu" },
];

export default function Favorites() {
  const [query, setQuery] = useState("");
  const [sortBy, setSortBy] = useState("recent");
  const { favorites, removeFavorite, clearFavorites, isFavorite, toggleFavorite } = useFavorites();
  const { selectedWallpaper, openModal, closeModal } = useModal();

  const filteredFavorites = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    const matched = favorites.filter((item) => {
      if (!normalizedQuery) {
        return true;
      }

      return [item.title, ...(item.tags || [])]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(normalizedQuery));
    });

    return matched.sort((left, right) => {
      if (sortBy === "title") {
        return (left.title || "").localeCompare(right.title || "");
      }

      if (sortBy === "popular") {
        return (right.favorites || 0) - (left.favorites || 0);
      }

      return new Date(right.savedAt || 0) - new Date(left.savedAt || 0);
    });
  }, [favorites, query, sortBy]);

  return (
    <>
      <section className="hero-card compact">
        <div className="hero-copy">
          <p className="eyebrow">Favorites collection</p>
          <h1>Bộ sưu tập đã lưu</h1>
          <p className="hero-description">
            Quản lý các wallpaper bạn thích, tìm lại nhanh theo tên hoặc tag, xóa từng ảnh hoặc dọn toàn bộ danh sách.
          </p>
        </div>

        <div className="hero-stats">
          <div className="stat-box">
            <span className="stat-value">{favorites.length}</span>
            <span className="stat-label">Tổng mục lưu</span>
          </div>
          <div className="stat-box">
            <span className="stat-value">{filteredFavorites.length}</span>
            <span className="stat-label">Đang hiển thị</span>
          </div>
        </div>
      </section>

      <section className="control-panel">
        <div className="search-form">
          <label className="search-field">
            <Search size={18} />
            <input
              type="search"
              placeholder="Tìm trong bộ sưu tập đã lưu..."
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>

          <label className="field-block small">
            <span>Sắp xếp</span>
            <select value={sortBy} onChange={(event) => setSortBy(event.target.value)}>
              {SORTERS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            className="secondary-btn danger"
            onClick={clearFavorites}
            disabled={favorites.length === 0}
          >
            <Trash2 size={16} />
            Xóa tất cả
          </button>
        </div>
      </section>

      {favorites.length === 0 ? (
        <section className="message-card">
          <h2>Chưa có wallpaper nào được lưu</h2>
          <p>Quay lại trang khám phá để thêm ảnh vào bộ sưu tập của bạn.</p>
          <Link to="/" className="primary-btn inline-link">
            Khám phá ngay
          </Link>
        </section>
      ) : null}

      {favorites.length > 0 && filteredFavorites.length === 0 ? (
        <section className="message-card">
          <h2>Không có mục nào khớp bộ lọc</h2>
          <p>Thử đổi từ khóa tìm kiếm hoặc kiểu sắp xếp.</p>
        </section>
      ) : null}

      <section className="wallpaper-grid">
        {filteredFavorites.map((wallpaper) => (
          <WallpaperCard
            key={wallpaper.id}
            wallpaper={wallpaper}
            isFavorite={isFavorite(wallpaper.id)}
            onToggleFavorite={(item) => removeFavorite(item.id)}
            onOpenModal={openModal}
          />
        ))}
      </section>

      <Modal
        wallpaper={selectedWallpaper}
        isFavorite={selectedWallpaper ? isFavorite(selectedWallpaper.id) : false}
        onClose={closeModal}
        onToggleFavorite={toggleFavorite}
      />
    </>
  );
}
