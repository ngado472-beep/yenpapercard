import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Phone, MessageCircle, ShieldCheck, Sparkles } from 'lucide-react';
import PrivacyModal from './PrivacyModal';

export default function Footer() {
  const [privacyOpen, setPrivacyOpen] = useState(false);

  return (
    <>
      <footer className="border-t border-[#E6DFD3] bg-[#F3EDE3]/70">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid gap-10 md:grid-cols-4">
            <div className="md:col-span-2 space-y-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#6F8273] text-white font-serif-display text-lg font-semibold">
                  Y
                </div>
                <span className="font-serif-display text-2xl font-semibold text-[#2D332E]">
                  YÊN Paper & Card
                </span>
              </div>
              <p className="text-sm italic text-[#4F6153]">
                “Lưu giữ khoảnh khắc, gửi trao lời yêu thương.”
              </p>
              <p className="max-w-md text-sm leading-relaxed text-[#656E66]">
                Nền tảng thiệp mời điện tử, thiệp in giấy mỹ thuật và hệ sinh thái quản lý sự kiện toàn diện trước, trong và sau ngày trọng đại.
              </p>
            </div>

            <div className="space-y-3">
              <h4 className="text-xs font-semibold uppercase tracking-widest text-[#4F6153]">
                Điều hướng
              </h4>
              <ul className="space-y-2 text-sm text-[#4C544D]">
                <li><Link to="/" className="hover:text-[#4F6153]">Trang chủ</Link></li>
                <li><Link to="/mau-thiep" className="hover:text-[#4F6153]">Mẫu thiệp</Link></li>
                <li><Link to="/tu-thiet-ke" className="hover:text-[#4F6153]">Tự thiết kế</Link></li>
                <li><Link to="/huong-dan" className="hover:text-[#4F6153]">Hướng dẫn & FAQ</Link></li>
                <li>
                  <Link to="/invite/minh-anh-hoang-nam/ma-hn-01" className="inline-flex items-center gap-1 hover:text-[#4F6153]">
                    <Sparkles className="h-3.5 w-3.5 text-[#C78A88]" />
                    Xem thiệp mẫu thực tế
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <h4 className="text-xs font-semibold uppercase tracking-widest text-[#4F6153]">
                Liên hệ chính thức
              </h4>
              <div className="space-y-2.5 text-sm">
                <a
                  href="https://zalo.me/0985062006"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-[#4F6153] font-medium hover:underline"
                >
                  <MessageCircle className="h-4 w-4" />
                  Zalo: 0985062006
                </a>
                <a
                  href="tel:0985062006"
                  className="flex items-center gap-2 text-[#2D332E] hover:underline"
                >
                  <Phone className="h-4 w-4 text-[#6F8273]" />
                  Hotline: 0985062006
                </a>
                <button
                  type="button"
                  onClick={() => setPrivacyOpen(true)}
                  className="flex items-center gap-2 text-xs text-[#656E66] hover:text-[#2D332E] pt-1"
                >
                  <ShieldCheck className="h-4 w-4 text-[#6F8273]" />
                  Chính sách quyền riêng tư & Bảo mật
                </button>
              </div>
            </div>
          </div>

          <div className="mt-10 border-t border-[#E2DDD3] pt-6 flex flex-col gap-2 text-xs text-[#656E66] sm:flex-row sm:items-center sm:justify-between">
            <p>© {new Date().getFullYear()} YÊN Paper & Card — All-in-One Event Ecosystem.</p>
            <p>Thiết kế thanh lịch • Dữ liệu riêng tư • Thân thiện trên mọi thiết bị.</p>
          </div>
        </div>
      </footer>
      <PrivacyModal open={privacyOpen} onClose={() => setPrivacyOpen(false)} />
    </>
  );
}
