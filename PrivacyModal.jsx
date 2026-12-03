import React from 'react';
import { ShieldCheck, X } from 'lucide-react';

export default function PrivacyModal({ open, onClose }) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-xs">
      <div className="relative max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[#E2DDD3] bg-[#FBF9F5] p-6 sm:p-8 shadow-xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng chính sách quyền riêng tư"
          className="absolute right-5 top-5 rounded-full p-2 text-[#656E66] hover:bg-[#EFE9DE]"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="mb-4 flex items-center gap-3 text-[#4F6153]">
          <ShieldCheck className="h-6 w-6" />
          <h3 className="font-serif-display text-2xl font-semibold">
            Chính sách Bảo mật & Quyền riêng tư — YÊN Paper & Card
          </h3>
        </div>

        <div className="space-y-4 text-sm leading-relaxed text-[#454D46]">
          <p>
            YÊN Paper & Card cam kết bảo vệ tuyệt đối dữ liệu cá nhân của chủ tiệc và khách mời trong toàn bộ hành trình trước, trong và sau sự kiện.
          </p>
          <div className="rounded-2xl bg-[#F3EDE3] p-4 space-y-2">
            <h4 className="font-semibold text-[#2D332E]">1. Kiểm soát truy cập & Phân quyền nghiêm ngặt</h4>
            <ul className="list-disc pl-5 space-y-1">
              <li>Danh sách khách mời, số điện thoại cá nhân và ghi chú riêng chỉ chủ tiệc được xác thực mới có quyền xem và chỉnh sửa.</li>
              <li>Sổ tay tiền mừng, quà tặng và lịch đáp lễ được bảo vệ riêng tư, tuyệt đối không công khai trên trang thiệp mời hoặc đường dẫn chia sẻ.</li>
              <li>Mọi yêu cầu truy xuất dữ liệu đều được kiểm tra quyền sở hữu phía máy chủ trước khi trả kết quả.</li>
            </ul>
          </div>
          <div className="rounded-2xl bg-[#F3EDE3] p-4 space-y-2">
            <h4 className="font-semibold text-[#2D332E]">2. Quyền sở hữu & Xóa dữ liệu</h4>
            <ul className="list-disc pl-5 space-y-1">
              <li>Chủ tiệc có quyền xuất toàn bộ danh sách khách mời, tiền mừng và lịch đáp lễ ra file Excel bất kỳ lúc nào.</li>
              <li>Chủ tiệc có quyền xóa vĩnh viễn sự kiện và toàn bộ dữ liệu liên quan trực tiếp trong khu vực Quản lý sự kiện.</li>
            </ul>
          </div>
          <p className="text-xs text-[#656E66]">
            Liên hệ hỗ trợ bảo mật dữ liệu qua Zalo / Hotline chính thức: <strong>0985062006</strong>.
          </p>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full bg-[#6F8273] px-6 py-2.5 text-sm font-medium text-white hover:bg-[#4F6153] transition"
          >
            Đã hiểu
          </button>
        </div>
      </div>
    </div>
  );
}
