import { Heart, Moon, Sparkles, SunMedium } from "lucide-react";
import { NavLink, Outlet } from "react-router-dom";
import { useFavorites } from "../hooks/useFavorites";
import { useTheme } from "../hooks/useTheme";

function NavItem({ to, children }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}
    >
      {children}
    </NavLink>
  );
}

export default function Layout() {
  const { theme, toggleTheme } = useTheme();
  const { favorites } = useFavorites();

  return (
    <div className="shell">
      <div className="bg-orb bg-orb-left" aria-hidden="true" />
      <div className="bg-orb bg-orb-right" aria-hidden="true" />

      <header className="site-header">
        <div className="brand-block">
          <div className="brand-mark">
            <Sparkles size={18} />
          </div>
          <div>
            <NavLink to="/" className="brand-link">
              MyWallpaper
            </NavLink>
            <p className="brand-copy">Bộ sưu tập hình nền tối giản, tìm nhanh, lưu gọn.</p>
          </div>
        </div>

        <nav className="site-nav" aria-label="Primary">
          <NavItem to="/">Khám phá</NavItem>
          <NavItem to="/favorites">
            Yêu thích
            <span className="nav-count">{favorites.length}</span>
          </NavItem>
        </nav>

        <button
          type="button"
          className="theme-toggle"
          onClick={toggleTheme}
          aria-label="Chuyển giao diện"
          title="Chuyển giao diện"
        >
          {theme === "dark" ? <SunMedium size={18} /> : <Moon size={18} />}
          <span>{theme === "dark" ? "Sáng" : "Tối"}</span>
        </button>
      </header>

      <main className="page-content">
        <Outlet />
      </main>

      <footer className="site-footer">
        <p>Wallhaven explorer with local favorites.</p>
        <NavLink to="/favorites" className="footer-favorites">
          <Heart size={14} />
          <span>{favorites.length} mục đã lưu</span>
        </NavLink>
      </footer>
    </div>
  );
}
