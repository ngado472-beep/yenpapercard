import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, MessageCircle, Phone, Sparkles } from 'lucide-react';

const STEPS = [
  {
    num: '01',
    title: 'Chọn mẫu thiệp',
    desc: 'Truy cập trang Mẫu thiệp, lọc theo dịp (Cưới, Sinh nhật, Kỷ niệm, Khai trương, Sự kiện) và phong cách yêu thích để xem trước.',
  },
  {
    num: '02',
    title: 'Tự thiết kế hoặc yêu cầu thiết kế riêng',
    desc: 'Mở trình Tự thiết kế để tùy biến màu sắc, font chữ, tải ảnh cá nhân hoặc gửi yêu cầu để đội ngũ YÊN thiết kế độc quyền.',
  },
  {
    num: '03',
    title: 'Nhập thông tin sự kiện',
    desc: 'Điền tên cô dâu/chú rể hoặc chủ tiệc, ngày giờ, địa điểm tổ chức, liên kết Google Maps, lịch trình và lời mời trang trọng.',
  },
  {
    num: '04',
    title: 'Thêm danh sách khách mời',
    desc: 'Nhập trực tiếp từng khách hoặc tải lên file Excel để hệ thống tự động tạo đường link thiệp cá nhân hóa mang tên từng người.',
  },
  {
    num: '05',
    title: 'Gửi thiệp qua Zalo hoặc Messenger',
    desc: 'Sao chép đường link riêng hoặc nhấn nút chia sẻ trực tiếp qua Zalo và Messenger. Khách mời mở xem ngay trên trình duyệt di động.',
  },
  {
    num: '06',
    title: 'Theo dõi xác nhận tham dự (RSVP)',
    desc: 'Khách mời chỉ cần bấm nút lớn “THAM DỰ” hoặc “KHÔNG THAM DỰ”. Số liệu phản hồi cập nhật tự động theo thời gian thực.',
  },
  {
    num: '07',
    title: 'Quản lý sự kiện & chốt số bàn',
    desc: 'Sát ngày tiệc, kiểm tra danh sách chưa phản hồi, chuẩn bị tin nhắn nhắc lịch và theo dõi số bàn đề xuất để chốt chuẩn với nhà hàng.',
  },
  {
    num: '08',
    title: 'Sử dụng sổ tay tiền mừng và đáp lễ',
    desc: 'Sau tiệc, ghi nhận tiền mừng, quà tặng trong khu vực riêng tư được phân quyền, đặt ngày nhắc đáp lễ và xuất Excel lưu trữ.',
  },
];

const FAQS = [
  {
    q: 'Có được chỉnh sửa thiệp không?',
    a: 'Có. Bạn có thể tự do chỉnh sửa nội dung lời mời, ngày giờ, địa điểm, ảnh cá nhân, màu sắc và font chữ ngay trên trình Tự thiết kế hoặc cập nhật trong khu vực Quản lý sự kiện bất cứ lúc nào.',
  },
  {
    q: 'Có thể cá nhân hóa từng khách mời không?',
    a: 'Có. Khi nhập danh sách khách mời (thủ công hoặc bằng file Excel), YÊN tự động tạo đường link riêng cho từng khách, hiển thị lời chào trang trọng đúng tên người nhận trên đầu tấm thiệp.',
  },
  {
    q: 'Có cần tải ứng dụng không?',
    a: 'Không. Cả chủ tiệc và khách mời đều sử dụng trực tiếp trên trình duyệt điện thoại (Zalo, Safari, Chrome) hoặc cài như Web-app PWA nhẹ nhàng, đặc biệt thân thiện với người lớn tuổi.',
  },
  {
    q: 'Làm sao để khách xác nhận tham dự?',
    a: 'Ngay trên thiệp mời có hai nút bấm lớn, rõ ràng là “THAM DỰ” và “KHÔNG THAM DỰ”. Khách chọn số người đi cùng và gửi lời chúc mà không cần đăng nhập; nếu có thay đổi, khách có thể cập nhật lại mà không bị ghi trùng.',
  },
  {
    q: 'Có thể xuất danh sách khách ra Excel không?',
    a: 'Có. Trong bảng Quản lý khách mời và Sổ tay tiền mừng đều có nút Xuất Excel (.xlsx) để chủ tiệc tải về đối chiếu với gia đình hoặc nhà hàng.',
  },
  {
    q: 'Có thể đặt thiệp in không?',
    a: 'Có. YÊN cung cấp đầy đủ Thiệp in Cơ bản (từ 500.000 VNĐ/100 thiệp), Thiệp in Cao cấp (từ 850.000 VNĐ/100 thiệp) và các gói Combo kết hợp đồng bộ giữa thiệp in giấy mỹ thuật và hệ sinh thái thiệp điện tử.',
  },
];

export default function GuidePage() {
  const [openFaq, setOpenFaq] = useState(0);

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8 space-y-16">
      <div className="text-center space-y-3">
        <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[#6F8273]">
          Hướng dẫn sử dụng YÊN
        </span>
        <h1 className="font-serif-display text-4xl font-semibold text-[#2D332E] sm:text-5xl">
          8 bước đồng hành trọn vẹn ngày trọng đại
        </h1>
        <p className="mx-auto max-w-2xl text-sm text-[#5C645D]">
          Mọi thao tác được thiết kế đơn giản để bạn dễ dàng khởi tạo chỉ trong vài phút, đồng thời hỗ trợ khách mời mọi lứa tuổi.
        </p>
      </div>

      {/* 8 bước */}
      <div className="grid gap-5 sm:grid-cols-2">
        {STEPS.map((s) => (
          <div key={s.num} className="rounded-3xl border border-[#E6DFD3] bg-white p-6 space-y-2 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="font-serif-display text-3xl font-semibold text-[#C78A88]">{s.num}</span>
              <Sparkles className="h-4 w-4 text-[#6F8273]/60" />
            </div>
            <h2 className="text-base font-semibold text-[#2D332E]">{s.title}</h2>
            <p className="text-sm leading-relaxed text-[#5C645D]">{s.desc}</p>
          </div>
        ))}
      </div>

      {/* FAQ */}
      <section className="space-y-6">
        <div className="text-center space-y-1">
          <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[#6F8273]">
            Giải đáp thắc mắc
          </span>
          <h2 className="font-serif-display text-3xl font-semibold text-[#2D332E]">
            Câu hỏi thường gặp (FAQ)
          </h2>
        </div>

        <div className="space-y-3">
          {FAQS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={item.q} className="overflow-hidden rounded-2xl border border-[#E6DFD3] bg-white">
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                  className="flex w-full items-center justify-between px-6 py-4 text-left font-medium text-[#2D332E] hover:bg-[#FBF9F5]"
                >
                  <span className="text-sm sm:text-base">{item.q}</span>
                  <ChevronDown className={`h-4 w-4 shrink-0 text-[#6F8273] transition ${isOpen ? 'rotate-180' : ''}`} />
                </button>
                {isOpen && (
                  <div className="border-t border-[#F0EAE0] bg-[#FBF9F5] px-6 py-4 text-sm leading-relaxed text-[#525A53]">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* CTA Zalo cuối trang */}
      <section className="rounded-[32px] border border-[#6F8273]/30 bg-[#E6EDE7]/70 p-8 sm:p-10 text-center space-y-5">
        <h3 className="font-serif-display text-3xl font-semibold text-[#2D332E]">
          Cần tư vấn thiết kế riêng hoặc hỗ trợ nhập danh sách khách?
        </h3>
        <p className="mx-auto max-w-xl text-sm text-[#4C544D]">
          Đội ngũ YÊN Paper & Card luôn sẵn sàng hỗ trợ trực tiếp qua Zalo hoặc điện thoại.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <a
            href="https://zalo.me/0985062006"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-[#6F8273] px-7 py-3.5 text-sm font-medium text-white hover:bg-[#4F6153] transition"
          >
            <MessageCircle className="h-4 w-4" />
            Liên hệ Zalo 0985062006
          </a>
          <a
            href="tel:0985062006"
            className="inline-flex items-center gap-2 rounded-full border border-[#6F8273] bg-white px-6 py-3.5 text-sm font-medium text-[#4F6153] hover:bg-[#FBF9F5] transition"
          >
            <Phone className="h-4 w-4" />
            Gọi 0985062006
          </a>
          <Link
            to="/tu-thiet-ke"
            className="inline-flex items-center gap-2 rounded-full bg-[#2D332E] px-6 py-3.5 text-sm font-medium text-white hover:bg-[#4F6153] transition"
          >
            Thử Tự thiết kế ngay
          </Link>
        </div>
      </section>
    </div>
  );
}
