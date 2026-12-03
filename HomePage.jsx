import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles, ArrowRight, CheckCircle2, CalendarCheck, BellRing,
  BookOpenCheck, Users, Table2, HeartHandshake, ShieldCheck,
  MessageCircle, Star, Building2, Camera, PartyPopper
} from 'lucide-react';
import { apiRequest } from '../utils/api';
import { formatVND } from '../utils/format';
import CardPreview from '../components/CardPreview';

export default function HomePage() {
  const [featured, setFeatured] = useState([]);

  useEffect(() => {
    apiRequest('/api/templates')
      .then((res) => setFeatured((res.templates || []).filter((t) => t.is_featured).slice(0, 3)))
      .catch(() => setFeatured([]));
  }, []);

  return (
    <div className="paper-grain">
      {/* 1. BANNER CHÍNH */}
      <section className="relative overflow-hidden border-b border-[#E6DFD3]">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-20">
          <div className="lg:col-span-6 space-y-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#6F8273]/30 bg-[#E6EDE7] px-4 py-1.5 text-xs font-medium text-[#4F6153]">
              <Sparkles className="h-3.5 w-3.5" />
              All-in-One Event Ecosystem
            </span>

            <h1 className="font-serif-display text-4xl font-semibold leading-[1.15] text-[#2D332E] sm:text-5xl lg:text-[54px]">
              Lưu giữ khoảnh khắc, gửi trao lời yêu thương
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-[#5C645D] sm:text-lg">
              YÊN đồng hành cùng bạn trong hành trình tạo nên lời mời đặc biệt và quản lý ngày trọng đại một cách dễ dàng.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link
                to="/mau-thiep"
                className="inline-flex items-center gap-2 rounded-full bg-[#6F8273] px-7 py-3.5 text-sm font-medium text-white shadow-sm hover:bg-[#4F6153] transition"
              >
                Khám phá mẫu thiệp
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/tu-thiet-ke"
                className="inline-flex items-center gap-2 rounded-full border border-[#6F8273] bg-white px-7 py-3.5 text-sm font-medium text-[#4F6153] hover:bg-[#E6EDE7] transition"
              >
                Tự thiết kế
              </Link>
              <Link
                to="/invite/minh-anh-hoang-nam/ma-hn-01"
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#9C6564] underline underline-offset-4 hover:text-[#2D332E]"
              >
                Trải nghiệm thiệp khách mời thực tế
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative mx-auto max-w-md">
              <div className="absolute -left-6 -top-6 h-32 w-32 rounded-full bg-[#EED6D3]/60 blur-2xl" />
              <div className="absolute -bottom-6 -right-6 h-36 w-36 rounded-full bg-[#E6EDE7] blur-2xl" />
              <div className="relative space-y-4">
                <div className="overflow-hidden rounded-[28px] border border-[#E2DDD3] bg-white p-2.5 card-shadow">
                  <img
                    src="/images/hero-wedding.svg"
                    alt="Thiệp cưới cao cấp và hoa pastel YÊN Paper & Card"
                    className="h-60 w-full rounded-[22px] object-cover"
                  />
                </div>
                <div className="rounded-2xl border border-[#E2DDD3] bg-[#FBF9F5]/95 p-4 backdrop-blur-sm card-shadow">
                  <p className="font-serif-display text-lg italic text-[#4F6153]">
                    “Không chỉ là một tấm thiệp – YÊN đồng hành cùng bạn trước, trong và sau ngày trọng đại.”
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. GIỚI THIỆU THƯƠNG HIỆU */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 rounded-[32px] border border-[#E6DFD3] bg-[#F3EDE3]/60 p-8 sm:p-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <img
              src="/images/paper-floral.svg"
              alt="Giấy mỹ thuật và hoa pastel"
              className="h-72 w-full rounded-3xl object-cover shadow-sm"
            />
          </div>
          <div className="lg:col-span-7 space-y-4">
            <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[#6F8273]">
              Về YÊN Paper & Card
            </span>
            <h2 className="font-serif-display text-3xl font-semibold text-[#2D332E] sm:text-4xl">
              Vẻ đẹp tinh giản hòa quyện cùng công nghệ tổ chức sự kiện hiện đại
            </h2>
            <p className="text-sm leading-relaxed text-[#525A53] sm:text-base">
              Khởi nguồn từ tình yêu với giấy mỹ thuật, hoa cỏ pastel và những khoảnh khắc sum vầy, YÊN Paper & Card không đi theo mô hình bán thiệp đại trà. Chúng tôi kết hợp thẩm mỹ tối giản thanh lịch với hệ sinh thái quản lý sự kiện khép kín — từ gửi thiệp cá nhân hóa, xác nhận tham dự không cần tải app, dự tính số bàn tiệc sát ngày cưới đến sổ tay tiền mừng và nhắc lịch đáp lễ sau tiệc.
            </p>
            <div className="grid grid-cols-2 gap-4 pt-2 sm:grid-cols-3">
              <div className="rounded-2xl bg-white/80 p-3.5 border border-[#E7E1D7]">
                <p className="font-serif-display text-2xl font-semibold text-[#4F6153]">3 Giai đoạn</p>
                <p className="text-xs text-[#656E66]">Pre-Event • Pre-Check • Post-Event</p>
              </div>
              <div className="rounded-2xl bg-white/80 p-3.5 border border-[#E7E1D7]">
                <p className="font-serif-display text-2xl font-semibold text-[#4F6153]">0 Ứng dụng</p>
                <p className="text-xs text-[#656E66]">Mở trực tiếp trên Zalo & trình duyệt</p>
              </div>
              <div className="col-span-2 sm:col-span-1 rounded-2xl bg-white/80 p-3.5 border border-[#E7E1D7]">
                <p className="font-serif-display text-2xl font-semibold text-[#4F6153]">Riêng tư 100%</p>
                <p className="text-xs text-[#656E66]">Bảo mật danh sách khách & tiền mừng</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. BỘ SƯU TẬP THIỆP NỔI BẬT */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[#6F8273]">
              Bộ sưu tập nổi bật
            </span>
            <h2 className="mt-1 font-serif-display text-3xl font-semibold text-[#2D332E] sm:text-4xl">
              Những thiết kế được yêu thích nhất
            </h2>
          </div>
          <Link
            to="/mau-thiep"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#4F6153] hover:underline"
          >
            Xem toàn bộ 15+ mẫu thiệp
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-8 md:grid-cols-3">
          {featured.map((tpl) => (
            <div
              key={tpl.id}
              className="flex flex-col justify-between rounded-3xl border border-[#E6DFD3] bg-white p-5 transition hover:-translate-y-1 hover:shadow-md"
            >
              <div className="space-y-4">
                <CardPreview
                  compact
                  title={tpl.name}
                  category={tpl.category}
                  bgColor={tpl.bg_color}
                  primaryColor={tpl.accent_color}
                  textColor={tpl.text_color}
                  fontHeading={tpl.font_heading}
                  motif={tpl.motif}
                  invitationText={tpl.default_message}
                />
                <div>
                  <div className="flex items-center justify-between">
                    <span className="rounded-full bg-[#E6EDE7] px-3 py-0.5 text-[11px] font-medium text-[#4F6153]">
                      {tpl.style}
                    </span>
                    <span className="text-sm font-semibold text-[#4F6153]">{formatVND(tpl.price)}</span>
                  </div>
                  <h3 className="mt-2 font-serif-display text-2xl font-semibold text-[#2D332E]">
                    {tpl.name}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#656E66]">{tpl.description}</p>
                </div>
              </div>
              <div className="mt-5 flex gap-2">
                <Link
                  to={`/tu-thiet-ke?template=${tpl.slug}`}
                  className="flex-1 rounded-full bg-[#6F8273] py-2.5 text-center text-xs font-medium text-white hover:bg-[#4F6153] transition"
                >
                  Sử dụng mẫu này
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. HỆ SINH THÁI QUẢN LÝ SỰ KIỆN ALL-IN-ONE */}
      <section className="border-y border-[#E6DFD3] bg-[#F3EDE3]/55 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center space-y-2">
            <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[#6F8273]">
              Điểm khác biệt cốt lõi
            </span>
            <h2 className="font-serif-display text-3xl font-semibold text-[#2D332E] sm:text-4xl">
              Hệ sinh thái Quản lý Sự kiện 3 Giai đoạn
            </h2>
            <p className="text-sm text-[#5C645D]">
              “Chốt chuẩn số bàn tiệc, hạn chế chi phí phát sinh và quản lý tiền mừng không còn sai sót.”
            </p>
          </div>

          <div className="mt-12 grid gap-6 lg:grid-cols-3">
            <div className="rounded-3xl border border-[#E2DDD3] bg-[#FBF9F5] p-7 space-y-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E6EDE7] text-[#4F6153]">
                <CalendarCheck className="h-6 w-6" />
              </div>
              <span className="inline-block text-xs font-semibold uppercase tracking-widest text-[#6F8273]">
                1. Trước tiệc — Pre-Event
              </span>
              <h3 className="font-serif-display text-2xl font-semibold text-[#2D332E]">
                Thiệp cá nhân hóa & RSVP không app
              </h3>
              <ul className="space-y-2 text-sm text-[#525A53]">
                <li className="flex items-start gap-2"><CheckCircle2 className="h-4 w-4 shrink-0 text-[#6F8273] mt-0.5" /> Nhập danh sách khách từ Excel, tạo link riêng mang tên từng khách mời.</li>
                <li className="flex items-start gap-2"><CheckCircle2 className="h-4 w-4 shrink-0 text-[#6F8273] mt-0.5" /> Chia sẻ trực tiếp qua Zalo & Messenger, thân thiện cả với người lớn tuổi.</li>
                <li className="flex items-start gap-2"><CheckCircle2 className="h-4 w-4 shrink-0 text-[#6F8273] mt-0.5" /> Khách xác nhận 1 chạm, chống trùng phản hồi và cập nhật thống kê tức thì.</li>
              </ul>
            </div>

            <div className="rounded-3xl border border-[#E2DDD3] bg-[#FBF9F5] p-7 space-y-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EED6D3]/70 text-[#8F5654]">
                <BellRing className="h-6 w-6" />
              </div>
              <span className="inline-block text-xs font-semibold uppercase tracking-widest text-[#9C6564]">
                2. Sát ngày tiệc — Pre-Check
              </span>
              <h3 className="font-serif-display text-2xl font-semibold text-[#2D332E]">
                Nhắc lịch & Dự tính số bàn chuẩn xác
              </h3>
              <ul className="space-y-2 text-sm text-[#525A53]">
                <li className="flex items-start gap-2"><CheckCircle2 className="h-4 w-4 shrink-0 text-[#C78A88] mt-0.5" /> Soạn lịch nhắc trước 2 ngày & 1 ngày (Zalo ZNS / SMS / Email — hiển thị minh bạch trạng thái tích hợp).</li>
                <li className="flex items-start gap-2"><CheckCircle2 className="h-4 w-4 shrink-0 text-[#C78A88] mt-0.5" /> Tính toán tự động số bàn dự kiến, bàn dự phòng theo sĩ số mỗi bàn.</li>
                <li className="flex items-start gap-2"><CheckCircle2 className="h-4 w-4 shrink-0 text-[#C78A88] mt-0.5" /> Cảnh báo biến động khách giúp chủ tiệc chốt bàn với nhà hàng, tránh thừa hoặc thiếu cỗ.</li>
              </ul>
            </div>

            <div className="rounded-3xl border border-[#E2DDD3] bg-[#FBF9F5] p-7 space-y-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E6EDE7] text-[#4F6153]">
                <BookOpenCheck className="h-6 w-6" />
              </div>
              <span className="inline-block text-xs font-semibold uppercase tracking-widest text-[#6F8273]">
                3. Sau tiệc — Post-Event
              </span>
              <h3 className="font-serif-display text-2xl font-semibold text-[#2D332E]">
                Sổ tay tiền mừng & Lịch đáp lễ riêng tư
              </h3>
              <ul className="space-y-2 text-sm text-[#525A53]">
                <li className="flex items-start gap-2"><CheckCircle2 className="h-4 w-4 shrink-0 text-[#6F8273] mt-0.5" /> Ghi chép tiền mừng, quà tặng theo mối quan hệ; tìm kiếm, lọc và xuất Excel.</li>
                <li className="flex items-start gap-2"><CheckCircle2 className="h-4 w-4 shrink-0 text-[#6F8273] mt-0.5" /> Tạo lịch nhắc đáp lễ trong tương lai, theo dõi trạng thái đã/chưa đáp lễ.</li>
                <li className="flex items-start gap-2"><CheckCircle2 className="h-4 w-4 shrink-0 text-[#6F8273] mt-0.5" /> Bảo mật tuyệt đối — chỉ chủ tiệc được cấp quyền đăng nhập mới xem được.</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 5. CÁC GÓI SẢN PHẨM */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center space-y-2">
          <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[#6F8273]">
            Gói dịch vụ & Hợp tác
          </span>
          <h2 className="font-serif-display text-3xl font-semibold text-[#2D332E] sm:text-4xl">
            Linh hoạt theo nhu cầu mọi sự kiện
          </h2>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          {/* Gói Cơ bản */}
          <div className="flex flex-col justify-between rounded-3xl border border-[#E2DDD3] bg-white p-7">
            <div className="space-y-4">
              <span className="rounded-full bg-[#F3EDE3] px-3 py-1 text-xs font-medium text-[#5C645D]">
                Freemium / Giá rẻ
              </span>
              <h3 className="font-serif-display text-2xl font-semibold">Gói Cơ bản</h3>
              <p className="text-2xl font-semibold text-[#4F6153]">Từ 149.000 VNĐ</p>
              <ul className="space-y-2.5 text-sm text-[#525A53]">
                <li className="flex gap-2"><CheckCircle2 className="h-4 w-4 text-[#6F8273] shrink-0 mt-0.5" /> Mẫu thiệp thanh lịch có sẵn</li>
                <li className="flex gap-2"><CheckCircle2 className="h-4 w-4 text-[#6F8273] shrink-0 mt-0.5" /> Thay đổi thông tin & ảnh cá nhân</li>
                <li className="flex gap-2"><CheckCircle2 className="h-4 w-4 text-[#6F8273] shrink-0 mt-0.5" /> Thiệp điện tử chia sẻ Zalo / Messenger</li>
                <li className="flex gap-2"><CheckCircle2 className="h-4 w-4 text-[#6F8273] shrink-0 mt-0.5" /> RSVP & Thống kê tham dự cơ bản</li>
              </ul>
            </div>
            <Link
              to="/tu-thiet-ke"
              className="mt-7 block rounded-full border border-[#6F8273] py-3 text-center text-sm font-medium text-[#4F6153] hover:bg-[#E6EDE7] transition"
            >
              Bắt đầu thiết kế
            </Link>
          </div>

          {/* Gói Nâng cao */}
          <div className="relative flex flex-col justify-between rounded-3xl border-2 border-[#6F8273] bg-[#FBF9F5] p-7 shadow-md">
            <span className="absolute -top-3.5 right-6 rounded-full bg-[#6F8273] px-4 py-1 text-xs font-medium text-white">
              All-in-One Đề xuất
            </span>
            <div className="space-y-4">
              <span className="rounded-full bg-[#E6EDE7] px-3 py-1 text-xs font-medium text-[#4F6153]">
                Premium
              </span>
              <h3 className="font-serif-display text-2xl font-semibold">Gói Nâng cao</h3>
              <p className="text-2xl font-semibold text-[#4F6153]">Từ 249.000 VNĐ</p>
              <ul className="space-y-2 text-sm text-[#525A53]">
                <li className="flex gap-2"><CheckCircle2 className="h-4 w-4 text-[#6F8273] shrink-0 mt-0.5" /> Thiết kế độc quyền & cá nhân hóa từng khách</li>
                <li className="flex gap-2"><CheckCircle2 className="h-4 w-4 text-[#6F8273] shrink-0 mt-0.5" /> Nhập danh sách Excel & Bản đồ Google Maps</li>
                <li className="flex gap-2"><CheckCircle2 className="h-4 w-4 text-[#6F8273] shrink-0 mt-0.5" /> RSVP nâng cao & Quản lý khách mời</li>
                <li className="flex gap-2"><CheckCircle2 className="h-4 w-4 text-[#6F8273] shrink-0 mt-0.5" /> Nhắc lịch trước tiệc & Quản lý số bàn</li>
                <li className="flex gap-2"><CheckCircle2 className="h-4 w-4 text-[#6F8273] shrink-0 mt-0.5" /> Sổ tay tiền mừng, Quản lý đáp lễ & Xuất Excel</li>
                <li className="flex gap-2"><CheckCircle2 className="h-4 w-4 text-[#6F8273] shrink-0 mt-0.5" /> Lưu trữ quản lý sau tiệc lâu dài theo điều kiện gói</li>
              </ul>
            </div>
            <Link
              to="/tu-thiet-ke"
              className="mt-7 block rounded-full bg-[#6F8273] py-3 text-center text-sm font-medium text-white hover:bg-[#4F6153] transition"
            >
              Thiết kế Gói Nâng cao
            </Link>
          </div>

          {/* Hợp tác B2B */}
          <div className="flex flex-col justify-between rounded-3xl border border-[#E2DDD3] bg-[#F3EDE3]/60 p-7">
            <div className="space-y-4">
              <span className="rounded-full bg-[#EED6D3] px-3 py-1 text-xs font-medium text-[#7B4543]">
                Đối tác doanh nghiệp
              </span>
              <h3 className="font-serif-display text-2xl font-semibold">Hợp tác B2B</h3>
              <p className="text-lg font-semibold text-[#2D332E]">Theo thỏa thuận hợp tác</p>
              <ul className="space-y-2.5 text-sm text-[#525A53]">
                <li className="flex gap-2"><Building2 className="h-4 w-4 text-[#6F8273] shrink-0 mt-0.5" /> Dành cho Wedding Planner, Studio cưới & Nhà hàng</li>
                <li className="flex gap-2"><CheckCircle2 className="h-4 w-4 text-[#6F8273] shrink-0 mt-0.5" /> Cấp mã giới thiệu đối tác riêng biệt</li>
                <li className="flex gap-2"><CheckCircle2 className="h-4 w-4 text-[#6F8273] shrink-0 mt-0.5" /> Theo dõi minh bạch số đơn & doanh thu giới thiệu</li>
                <li className="flex gap-2"><CheckCircle2 className="h-4 w-4 text-[#6F8273] shrink-0 mt-0.5" /> Chính sách chia sẻ doanh thu trao đổi trực tiếp</li>
              </ul>
            </div>
            <a
              href="https://zalo.me/0985062006"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-7 inline-flex items-center justify-center gap-2 rounded-full bg-[#2D332E] py-3 text-sm font-medium text-white hover:bg-[#4F6153] transition"
            >
              <MessageCircle className="h-4 w-4" />
              Trao đổi hợp tác qua Zalo
            </a>
          </div>
        </div>
      </section>

      {/* 6. LỢI ÍCH KHI LỰA CHỌN YÊN (Part I) */}
      <section className="border-t border-[#E6DFD3] bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center space-y-2">
            <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[#6F8273]">
              Vì sao chọn YÊN?
            </span>
            <h2 className="font-serif-display text-3xl font-semibold text-[#2D332E] sm:text-4xl">
              An tâm trọn vẹn từ tấm thiệp đầu tiên đến ngày sau tiệc
            </h2>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { icon: Users, title: 'Không bỏ sót khách mời', desc: 'Quản lý danh sách tập trung theo từng nhóm gia đình, bạn bè, đồng nghiệp và VIP.' },
              { icon: CalendarCheck, title: 'Xác nhận tham dự dễ dàng', desc: 'Hai nút lớn “THAM DỰ” và “KHÔNG THAM DỰ” rõ ràng, không cần đăng nhập hay tải app.' },
              { icon: Table2, title: 'Hạn chế thừa hoặc thiếu bàn', desc: 'Hệ thống tự tính số bàn dự kiến và bàn dự phòng để chủ tiệc làm việc với nhà hàng.' },
              { icon: ShieldCheck, title: 'Quản lý tiền mừng rõ ràng', desc: 'Sổ tay riêng tư chỉ chủ tiệc mới xem được, hỗ trợ tìm kiếm và xuất Excel đối chiếu.' },
              { icon: HeartHandshake, title: 'Không quên lịch đáp lễ', desc: 'Ghi nhận dịp và ngày nhắc đáp lễ trong tương lai, đánh dấu trạng thái rõ ràng.' },
              { icon: PartyPopper, title: 'Tất cả trong một nền tảng', desc: 'Kết hợp thiết kế thiệp, gửi mời Zalo, RSVP, chốt bàn và lưu giữ kỷ niệm.' },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="rounded-3xl border border-[#E6DFD3] bg-[#FBF9F5] p-6 space-y-2.5">
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#E6EDE7] text-[#4F6153]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-serif-display text-xl font-semibold text-[#2D332E]">{item.title}</h3>
                  <p className="text-sm leading-relaxed text-[#5C645D]">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7. QUY TRÌNH SỬ DỤNG */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end mb-10">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[#6F8273]">
              Quy trình đơn giản
            </span>
            <h2 className="mt-1 font-serif-display text-3xl font-semibold text-[#2D332E]">
              4 bước khởi tạo hành trình cùng YÊN
            </h2>
          </div>
          <Link to="/huong-dan" className="text-sm font-medium text-[#4F6153] hover:underline">
            Xem hướng dẫn 8 bước & FAQ →
          </Link>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { step: '01', title: 'Chọn hoặc tự thiết kế', desc: 'Chọn từ thư viện 15+ mẫu hoặc tùy chỉnh màu sắc, font chữ, ảnh cưới trực tiếp.' },
            { step: '02', title: 'Nhập khách & gửi link', desc: 'Tải lên file Excel danh sách khách, tạo link cá nhân hóa và gửi qua Zalo/Messenger.' },
            { step: '03', title: 'Theo dõi RSVP & chốt bàn', desc: 'Xem tỷ lệ phản hồi trực quan và để hệ thống đề xuất số bàn chuẩn sát ngày tiệc.' },
            { step: '04', title: 'Ghi sổ tay & đáp lễ', desc: 'Lưu giữ tiền mừng, quà tặng an toàn và đặt nhắc lịch đáp lễ cho tương lai.' },
          ].map((s) => (
            <div key={s.step} className="rounded-3xl border border-[#E6DFD3] bg-white p-6 space-y-2">
              <span className="font-serif-display text-3xl font-semibold text-[#C78A88]">{s.step}</span>
              <h3 className="font-semibold text-[#2D332E]">{s.title}</h3>
              <p className="text-sm text-[#656E66] leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 8. ĐÁNH GIÁ KHÁCH HÀNG & ĐỐI TÁC */}
      <section className="border-t border-[#E6DFD3] bg-[#F3EDE3]/60 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-14">
          <div>
            <h2 className="text-center font-serif-display text-3xl font-semibold text-[#2D332E]">
              Cảm nhận từ các cặp đôi & chủ tiệc
            </h2>
            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {[
                {
                  name: 'Minh Anh & Hoàng Nam',
                  role: 'Tiệc cưới tại TP.HCM',
                  quote: 'Ba mẹ hai bên rất thích vì chữ trên thiệp to rõ, chỉ bấm nút Tham dự là xong. Nhờ bảng tính số bàn mà gia đình chốt cỗ rất nhẹ nhàng.',
                },
                {
                  name: 'Thu Thảo',
                  role: 'Tiệc thôi nôi & Gia đình',
                  quote: 'Tính năng nhập Excel cá nhân hóa tên từng người khiến khách mời cảm thấy được trân trọng hơn hẳn khi nhận link qua Zalo.',
                },
                {
                  name: 'Chị Lan Hương',
                  role: 'Khai trương Showroom',
                  quote: 'Sau sự kiện mình xuất toàn bộ danh sách khách và quà chúc mừng ra Excel chỉ trong một nút bấm, rất gọn và bảo mật.',
                },
              ].map((t) => (
                <div key={t.name} className="rounded-3xl border border-[#E2DDD3] bg-[#FBF9F5] p-6 space-y-3">
                  <div className="flex gap-1 text-[#C78A88]">
                    {[...Array(5)].map((_, i) => <Star key={i} className="h-4 w-4 fill-current" />)}
                  </div>
                  <p className="text-sm italic leading-relaxed text-[#454D46]">“{t.quote}”</p>
                  <div className="pt-2 border-t border-[#E7E1D7]">
                    <p className="text-sm font-semibold text-[#2D332E]">{t.name}</p>
                    <p className="text-xs text-[#656E66]">{t.role}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border border-[#E2DDD3] bg-white p-8 text-center space-y-6">
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#6F8273]">
                Mạng lưới đối tác B2B
              </span>
              <h3 className="mt-1 font-serif-display text-2xl font-semibold text-[#2D332E]">
                Đồng hành cùng Wedding Planner, Studio & Nhà hàng Tiệc cưới
              </h3>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              {[
                { icon: Sparkles, name: 'Mộc Miên Wedding Planner', type: 'Wedding Planner' },
                { icon: Camera, name: 'Nắng Studio Bridal', type: 'Studio chụp ảnh cưới' },
                { icon: Building2, name: 'Thảo Điền Garden Banquet', type: 'Nhà hàng tiệc cưới' },
              ].map((p) => {
                const Icon = p.icon;
                return (
                  <div key={p.name} className="flex items-center justify-center gap-3 rounded-2xl border border-[#E7E1D7] bg-[#FBF9F5] px-4 py-4">
                    <Icon className="h-5 w-5 text-[#6F8273]" />
                    <div className="text-left">
                      <p className="text-sm font-semibold text-[#2D332E]">{p.name}</p>
                      <p className="text-xs text-[#656E66]">{p.type}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
