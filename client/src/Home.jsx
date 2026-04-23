import {
  ChevronLeft,
  ChevronRight,
  Flame,
  Search,
  Sparkles,
  TimerReset,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import Modal from "./components/Modal";
import Spinner from "./components/Spinner";
import WallpaperCard from "./components/WallpaperCard";
import { API_BASE_URL } from "./config";
import { useFavorites } from "./hooks/useFavorites";
import { useModal } from "./hooks/useModal";
import "./Home.css";

const QUICK_TOPICS = ["nature", "minimal", "cyberpunk", "space", "anime", "cars"];
const SORT_TABS = [
  { value: "", label: "Tất cả", icon: Sparkles },
  { value: "toplist", label: "Nổi bật nhất", icon: Flame },
  { value: "date_added", label: "Mới đăng tải", icon: TimerReset },
  { value: "favorites", label: "Được lưu nhiều", icon: Sparkles },
  { value: "views", label: "Xem nhiều", icon: Flame },
];
const CATEGORY_OPTIONS = [
  { value: "111", label: "Tất cả" },
  { value: "100", label: "General" },
  { value: "010", label: "Anime" },
  { value: "001", label: "People" },
];
const RANGE_TABS = [
  { value: "1d", label: "24 giờ" },
  { value: "3d", label: "3 ngày" },
  { value: "1w", label: "1 tuần" },
  { value: "1M", label: "1 tháng" },
];

function buildTitle(filters) {
  if (filters.query) {
    return `Kết quả cho "${filters.query}"`;
  }

  if (!filters.sorting) {
    return "Khám phá toàn bộ wallpaper theo cách trực quan hơn";
  }

  const sorting = SORT_TABS.find((item) => item.value === filters.sorting)?.label;
  return `Khám phá wallpaper ${sorting?.toLowerCase() || "đẹp"} hôm nay`;
}

export default function Home() {
  const [wallpapers, setWallpapers] = useState([]);
  const [featuredWallpapers, setFeaturedWallpapers] = useState([]);
  const [featuredIndex, setFeaturedIndex] = useState(0);
  const [searchInput, setSearchInput] = useState("");
  const [appliedFilters, setAppliedFilters] = useState({
    query: "",
    sorting: "",
    categories: "111",
    topRange: "1w",
  });
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState({ total: 0, lastPage: 1 });
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");
  const abortRef = useRef(null);

  const { isFavorite, toggleFavorite, favorites } = useFavorites();
  const { selectedWallpaper, openModal, closeModal } = useModal();

  const fetchFeaturedWallpapers = async () => {
    try {
      const params = new URLSearchParams({
        page: "1",
        sorting: "toplist",
        topRange: "1M",
        categories: "111",
      });
      const response = await fetch(`${API_BASE_URL}?${params.toString()}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Không thể tải carousel");
      }

      setFeaturedWallpapers((data.wallpapers || []).slice(0, 5));
    } catch (fetchError) {
      console.error(fetchError);
    }
  };

  const fetchWallpapers = async (nextPage, filters, replace = false) => {
    if (abortRef.current) {
      abortRef.current.abort();
    }

    const controller = new AbortController();
    abortRef.current = controller;

    setError("");
    if (replace) {
      setLoading(true);
    } else {
      setLoadingMore(true);
    }

    try {
      const params = new URLSearchParams({ page: String(nextPage) });

      if (filters.query) {
        params.set("q", filters.query);
      }

      if (filters.sorting) {
        params.set("sorting", filters.sorting);
      }

      if (filters.categories) {
        params.set("categories", filters.categories);
      }

      if (filters.topRange) {
        params.set("topRange", filters.topRange);
      }

      const response = await fetch(`${API_BASE_URL}?${params.toString()}`, {
        signal: controller.signal,
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Không thể tải wallpapers");
      }

      setWallpapers((current) => (replace ? data.wallpapers : [...current, ...data.wallpapers]));
      setPage(data.page);
      setMeta({ total: data.total, lastPage: data.last_page });
    } catch (fetchError) {
      if (fetchError.name !== "AbortError") {
        setError(fetchError.message);
      }
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  useEffect(() => {
    fetchWallpapers(1, appliedFilters, true);

    return () => abortRef.current?.abort();
  }, [appliedFilters]);

  useEffect(() => {
    fetchFeaturedWallpapers();
  }, []);

  useEffect(() => {
    if (featuredWallpapers.length <= 1) {
      return undefined;
    }

    const timer = window.setInterval(() => {
      setFeaturedIndex((current) => (current + 1) % featuredWallpapers.length);
    }, 5000);

    return () => window.clearInterval(timer);
  }, [featuredWallpapers]);

  const handleSubmit = (event) => {
    event.preventDefault();
    setAppliedFilters((current) => ({
      ...current,
      query: searchInput.trim(),
    }));
  };

  const handleQuickTopic = (topic) => {
    setSearchInput(topic);
    setAppliedFilters((current) => ({
      ...current,
      query: topic,
    }));
  };

  const handleFilterChange = (key, value) => {
    setAppliedFilters((current) => ({
      ...current,
      [key]: value,
    }));
  };

  const handleSelectSorting = (sorting) => {
    setAppliedFilters((current) => ({
      ...current,
      sorting,
    }));
  };

  const goFeatured = (direction) => {
    if (!featuredWallpapers.length) {
      return;
    }

    setFeaturedIndex((current) => {
      const next = current + direction;
      if (next < 0) {
        return featuredWallpapers.length - 1;
      }

      return next % featuredWallpapers.length;
    });
  };

  const canLoadMore = page < meta.lastPage && wallpapers.length > 0;
  const heroTitle = buildTitle(appliedFilters);
  const featuredCurrent = featuredWallpapers[featuredIndex];

  return (
    <>
      <section className="hero-card">
        <div className="hero-copy">
          <p className="eyebrow">Wallpaper discovery</p>
          <h1>{heroTitle}</h1>
          <p className="hero-description">
            Trang chủ được tổ chức lại để bạn có thể xem ảnh thịnh hành ngay, lọc theo từng mốc rõ ràng
            và vẫn giữ chế độ mặc định hiển thị đầy đủ nếu chưa chọn gì.
          </p>
        </div>

        <div className="hero-stats">
          <div className="stat-box">
            <span className="stat-value">{meta.total.toLocaleString("en-US")}</span>
            <span className="stat-label">Kết quả khả dụng</span>
          </div>
          <div className="stat-box">
            <span className="stat-value">{favorites.length}</span>
            <span className="stat-label">Ảnh đã lưu</span>
          </div>
          <div className="stat-box">
            <span className="stat-value">{wallpapers.length}</span>
            <span className="stat-label">Đang hiển thị</span>
          </div>
        </div>
      </section>

      {featuredCurrent ? (
        <section className="featured-panel">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Featured carousel</p>
              <h2>Ảnh nền nổi bật nhất</h2>
            </div>
            <div className="carousel-controls">
              <button type="button" className="circle-btn" onClick={() => goFeatured(-1)}>
                <ChevronLeft size={16} />
              </button>
              <button type="button" className="circle-btn" onClick={() => goFeatured(1)}>
                <ChevronRight size={16} />
              </button>
            </div>
          </div>

          <button type="button" className="featured-stage" onClick={() => openModal(featuredCurrent)}>
            <img
              src={featuredCurrent.image_url || featuredCurrent.thumb_url}
              alt={featuredCurrent.title || "Featured wallpaper"}
            />
            <div className="featured-overlay" />
            <div className="featured-copy">
              <span className="featured-badge">Top featured</span>
              <h3>{featuredCurrent.title || "Featured wallpaper"}</h3>
              <p>
                {featuredCurrent.resolution || "Unknown"} • {featuredCurrent.views ?? 0} lượt xem
              </p>
            </div>
          </button>

          <div className="featured-dots">
            {featuredWallpapers.map((item, index) => (
              <button
                key={item.id}
                type="button"
                className={`featured-dot${index === featuredIndex ? " active" : ""}`}
                onClick={() => setFeaturedIndex(index)}
                aria-label={`Chuyen den slide ${index + 1}`}
              />
            ))}
          </div>
        </section>
      ) : null}

      <section className="control-panel">
        <form className="search-form" onSubmit={handleSubmit}>
          <label className="search-field">
            <Search size={18} />
            <input
              type="search"
              placeholder="Tìm theo chủ đề, màu sắc, phong cách..."
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
            />
          </label>
          <button type="submit" className="primary-btn">
            Tìm kiếm
          </button>
        </form>

        <div className="filter-tabs">
          {SORT_TABS.map((option) => {
            const Icon = option.icon;

            return (
              <button
                key={option.value || "all"}
                type="button"
                className={`filter-tab${appliedFilters.sorting === option.value ? " active" : ""}`}
                onClick={() => handleSelectSorting(option.value)}
              >
                <Icon size={15} />
                {option.label}
              </button>
            );
          })}
        </div>

        <div className="filter-grid tighter">
          <label className="field-block">
            <span>Danh mục</span>
            <select
              value={appliedFilters.categories}
              onChange={(event) => handleFilterChange("categories", event.target.value)}
            >
              {CATEGORY_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <div className="field-block">
            <span>Mốc thời gian nổi bật</span>
            <div className="range-tabs">
              {RANGE_TABS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  className={`range-tab${appliedFilters.topRange === option.value ? " active" : ""}`}
                  disabled={appliedFilters.sorting !== "toplist"}
                  onClick={() => handleFilterChange("topRange", option.value)}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="topic-row">
          {QUICK_TOPICS.map((topic) => (
            <button
              key={topic}
              type="button"
              className="chip-btn"
              onClick={() => handleQuickTopic(topic)}
            >
              {topic}
            </button>
          ))}
        </div>
      </section>

      {error ? <div className="message-card error-card">{error}</div> : null}

      {loading ? (
        <div className="message-card">
          <Spinner label="Đang tải bộ sưu tập..." />
        </div>
      ) : null}

      {!loading && wallpapers.length === 0 ? (
        <div className="message-card">
          <h2>Không tìm thấy wallpaper phù hợp</h2>
          <p>Thử đổi từ khóa, danh mục hoặc quay lại mốc `Tất cả` để hiển thị đầy đủ.</p>
        </div>
      ) : null}

      <section className="wallpaper-grid">
        {wallpapers.map((wallpaper) => (
          <WallpaperCard
            key={wallpaper.id}
            wallpaper={wallpaper}
            isFavorite={isFavorite(wallpaper.id)}
            onToggleFavorite={toggleFavorite}
            onOpenModal={openModal}
          />
        ))}
      </section>

      {canLoadMore ? (
        <div className="loadmore-row">
          {loadingMore ? (
            <Spinner label="Đang tải thêm..." />
          ) : (
            <button
              type="button"
              className="secondary-btn"
              onClick={() => fetchWallpapers(page + 1, appliedFilters)}
            >
              Xem thêm
            </button>
          )}
        </div>
      ) : null}

      <Modal
        wallpaper={selectedWallpaper}
        isFavorite={selectedWallpaper ? isFavorite(selectedWallpaper.id) : false}
        onClose={closeModal}
        onToggleFavorite={toggleFavorite}
      />
    </>
  );
}
