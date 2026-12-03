import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, X, Phone, MessageCircle, Lock, LogOut, LayoutDashboard } from 'lucide-react';

export default function Navbar({ user, onLogout }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const navItems = [
    { to: '/', label: 'Trang chủ' },
    { to: '/mau-thiep', label: 'Mẫu thiệp' },
    { to: '/tu-thiet-ke', label: 'Tự thiết kế' },
    { to: '/huong-dan', label: 'Hướng dẫn' },
  ];

  const handleLogout = async () => {
    await onLogout();
    setMobileOpen(false);
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#E7E1D7] bg-[#FBF9F5]/92 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#6F8273]/30 bg-[#E6EDE7] text-[#4F6153] transition group-hover:bg-[#6F8273] group-hover:text-white">
            <span className="font-serif-display text-xl font-semibold">Y</span>
          </div>
          <div>
            <div className="font-serif-display text-xl font-semibold tracking-wide text-[#2D332E]">
              YÊN <span className="font-normal text-[#6F8273]">Paper & Card</span>
            </div>
            <p className="hidden text-[11px] tracking-wider text-[#656E66] sm:block">
              All-in-One Event Ecosystem
            </p>
          </div>
        </Link>

        {/* Menu chính chỉ gồm 4 mục theo đúng Part B */}
        <nav className="hidden items-center gap-7 lg:flex">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `text-sm font-medium transition-colors ${
                  isActive
                    ? 'text-[#4F6153] underline decoration-[#C78A88] decoration-2 underline-offset-8'
                    : 'text-[#4C544D] hover:text-[#4F6153]'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Phía bên phải: Zalo, SĐT 0985062006, Đăng nhập quản trị */}
        <div className="hidden items-center gap-2.5 lg:flex">
          <a
            href="https://zalo.me/0985062006"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#6F8273]/35 bg-[#E6EDE7] px-3.5 py-2 text-xs font-medium text-[#4F6153] hover:bg-[#6F8273] hover:text-white transition"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            Liên hệ Zalo
          </a>
          <a
            href="tel:0985062006"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#E2DDD3] bg-white px-3.5 py-2 text-xs font-medium text-[#2D332E] hover:border-[#6F8273] transition"
          >
            <Phone className="h-3.5 w-3.5 text-[#6F8273]" />
            0985062006
          </a>

          {user ? (
            <div className="flex items-center gap-2">
              <Link
                to={user.role === 'admin' ? '/admin' : '/dashboard'}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#6F8273] px-4 py-2 text-xs font-medium text-white hover:bg-[#4F6153] transition"
              >
                <LayoutDashboard className="h-3.5 w-3.5" />
                {user.role === 'admin' ? 'Quản trị hệ thống' : 'Quản lý sự kiện'}
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                title="Đăng xuất"
                className="inline-flex items-center gap-1 rounded-full border border-[#E2DDD3] px-3 py-2 text-xs text-[#656E66] hover:bg-[#F3EDE3] transition"
              >
                <LogOut className="h-3.5 w-3.5" />
                Thoát
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#2D332E] px-4 py-2 text-xs font-medium text-white hover:bg-[#4F6153] transition"
            >
              <Lock className="h-3.5 w-3.5" />
              Đăng nhập quản trị
            </Link>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Mở menu điều hướng"
          className="inline-flex items-center justify-center rounded-xl border border-[#E2DDD3] bg-white p-2 text-[#2D332E] lg:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-[#E7E1D7] bg-[#FBF9F5] px-4 py-4 space-y-3 lg:hidden">
          <div className="flex flex-col space-y-2">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `rounded-xl px-3.5 py-2.5 text-sm font-medium ${
                    isActive ? 'bg-[#E6EDE7] text-[#4F6153]' : 'text-[#2D332E] hover:bg-[#F3EDE3]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </div>

          <div className="border-t border-[#E7E1D7] pt-3 flex flex-col gap-2">
            <div className="grid grid-cols-2 gap-2">
              <a
                href="https://zalo.me/0985062006"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#E6EDE7] px-3 py-2.5 text-xs font-medium text-[#4F6153]"
              >
                <MessageCircle className="h-4 w-4" />
                Zalo YÊN
              </a>
              <a
                href="tel:0985062006"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#E2DDD3] bg-white px-3 py-2.5 text-xs font-medium text-[#2D332E]"
              >
                <Phone className="h-4 w-4 text-[#6F8273]" />
                0985062006
              </a>
            </div>
            {user ? (
              <div className="flex gap-2">
                <Link
                  to={user.role === 'admin' ? '/admin' : '/dashboard'}
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#6F8273] px-4 py-2.5 text-xs font-medium text-white"
                >
                  <LayoutDashboard className="h-4 w-4" />
                  {user.role === 'admin' ? 'Quản trị hệ thống' : 'Quản lý sự kiện'}
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="rounded-xl border border-[#E2DDD3] bg-white px-4 py-2.5 text-xs font-medium text-[#656E66]"
                >
                  Thoát
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#2D332E] px-4 py-2.5 text-xs font-medium text-white"
              >
                <Lock className="h-4 w-4" />
                Đăng nhập quản trị
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
