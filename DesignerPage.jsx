import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  Palette, Type, Upload, FileSpreadsheet, Download, Save,
  Send, CheckCircle2, Users, Sparkles
} from 'lucide-react';
import { apiRequest } from '../utils/api';
import { formatVND } from '../utils/format';
import { downloadGuestTemplateExcel, parseGuestExcelFile } from '../utils/excel';
import CardPreview from '../components/CardPreview';

const PACKAGES = [
  { name: 'Thiệp số Cơ bản', price: 149000, desc: 'Thiệp điện tử + RSVP cơ bản' },
  { name: 'Thiệp số Cao cấp', price: 249000, desc: 'Cá nhân hóa Excel + All-in-One 3 giai đoạn' },
  { name: 'Thiệp in Cơ bản (100 thiệp)', price: 500000, desc: 'In giấy mỹ thuật tiêu chuẩn' },
  { name: 'Thiệp in Cao cấp (100 thiệp)', price: 850000, desc: 'Giấy mỹ thuật cao cấp ép kim / dập nổi' },
  { name: 'Combo Cơ bản', price: 599000, desc: 'Thiệp số + 100 thiệp in Cơ bản' },
  { name: 'Combo Cao cấp', price: 999000, desc: 'Thiệp số Cao cấp + 100 thiệp in Cao cấp' },
];

const COLOR_PRESETS = [
  { label: 'Xanh Sage', primary: '#6F8273', bg: '#FBF9F5' },
  { label: 'Hồng Pastel', primary: '#C78A88', bg: '#FDF8F7' },
  { label: 'Be Champagne', primary: '#9C7E4E', bg: '#F8F4EC' },
  { label: 'Xanh Ngọc Trầm', primary: '#4E6B5A', bg: '#F7F8F5' },
];

const FONT_OPTIONS = ['Cormorant Garamond', 'Playfair Display', 'Be Vietnam Pro'];

export default function DesignerPage({ user }) {
  const [searchParams] = useSearchParams();
  const [templates, setTemplates] = useState([]);
  const [selectedTpl, setSelectedTpl] = useState(null);

  const [form, setForm] = useState({
    title: 'Trân Trọng Kính Mời',
    category: 'Thiệp cưới',
    bride_name: 'Nguyễn Minh Anh',
    groom_name: 'Trần Hoàng Nam',
    host_name: '',
    event_date: '2026-12-28',
    event_time: '18:00',
    venue_name: 'Sảnh Thảo Mộc — White Palace',
    venue_address: '194 Hoàng Văn Thụ, Phú Nhuận, TP.HCM',
    maps_url: '',
    invitation_text: 'Trân trọng kính mời Quý khách đến chung vui và chúc phúc trong ngày trọng đại của chúng tôi.',
    custom_image_data: '',
    primary_color: '#6F8273',
    bg_color: '#FBF9F5',
    font_heading: 'Cormorant Garamond',
    package_type: 'Thiệp số Cao cấp',
    customer_name: user?.name || '',
    customer_phone: user?.phone || '',
    customer_email: user?.email || '',
    referral_code: '',
    create_event: Boolean(user),
  });

  const [excelGuests, setExcelGuests] = useState([
    { full_name: 'Cô Nguyễn Thị Lan', guest_group: 'Nhà gái', phone: '0903111222', attendee_count: 2 },
    { full_name: 'Lê Thu Hà', guest_group: 'Bạn bè', phone: '0918444555', attendee_count: 1 },
  ]);
  const [previewGuestIdx, setPreviewGuestIdx] = useState(0);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest('/api/templates').then((res) => {
      const list = res.templates || [];
      setTemplates(list);
      const slug = searchParams.get('template');
      const matched = list.find((t) => t.slug === slug) || list[0];
      if (matched) applyTemplate(matched);
    });
  }, []);

  const applyTemplate = (tpl) => {
    setSelectedTpl(tpl);
    setForm((prev) => ({
      ...prev,
      category: tpl.category,
      host_name: prev.host_name || (tpl.category !== 'Thiệp cưới' ? `${tpl.name}` : ''),
      primary_color: tpl.accent_color,
      bg_color: tpl.bg_color,
      font_heading: tpl.font_heading,
      invitation_text: tpl.default_message,
    }));
  };

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) {
      setError('Vui lòng chọn ảnh dung lượng dưới 3MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setForm((prev) => ({ ...prev, custom_image_data: String(reader.result || '') }));
      setError('');
    };
    reader.readAsDataURL(file);
  };

  const handleExcelUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const parsed = await parseGuestExcelFile(file);
      if (parsed.length === 0) {
        setError('File Excel không có dòng tên khách mời hợp lệ.');
        return;
      }
      setExcelGuests(parsed);
      setPreviewGuestIdx(0);
      setError('');
    } catch {
      setError('Không thể đọc file Excel. Vui lòng dùng đúng định dạng .xlsx/.xls/.csv.');
    }
  };

  const selectedPackage = PACKAGES.find((p) => p.name === form.package_type) || PACKAGES[1];

  const handleSubmitDesign = async (status) => {
    setError('');
    setFeedback(null);
    if (status === 'ordered' && (!form.customer_name.trim() || !form.customer_phone.trim())) {
      setError('Vui lòng nhập họ tên và số điện thoại liên hệ trước khi gửi yêu cầu đặt hàng.');
      return;
    }

    setSaving(true);
    try {
      const res = await apiRequest('/api/designs', {
        method: 'POST',
        body: JSON.stringify({
          ...form,
          template_id: selectedTpl?.id || null,
          event_type: form.category,
          personalized_guests: excelGuests,
          status,
          total_price: selectedPackage.price,
        }),
      });
      setFeedback({
        type: status,
        design: res.design,
        event: res.event,
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const activeGuestName = excelGuests[previewGuestIdx]?.full_name || '';

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[#6F8273]">
            Trình thiết kế thiệp trực tuyến
          </span>
          <h1 className="mt-1 font-serif-display text-3xl font-semibold text-[#2D332E] sm:text-4xl">
            Tự thiết kế & Cá nhân hóa khách mời
          </h1>
        </div>
        <div className="flex items-center gap-2 text-xs text-[#656E66]">
          <Sparkles className="h-4 w-4 text-[#6F8273]" />
          <span>Xem trước thời gian thực • Xuất bản thiệp cá nhân hóa từ Excel</span>
        </div>
      </div>

      {/* Bố cục 3 cột theo Part C.3 */}
      <div className="grid gap-6 lg:grid-cols-12 items-start">
        {/* BÊN TRÁI: Danh sách mẫu & Công cụ */}
        <div className="lg:col-span-4 space-y-5 rounded-3xl border border-[#E6DFD3] bg-white p-5 sm:p-6">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#4F6153] mb-2">
              1. Chọn mẫu nền
            </label>
            <select
              value={selectedTpl?.id || ''}
              onChange={(e) => {
                const found = templates.find((t) => String(t.id) === e.target.value);
                if (found) applyTemplate(found);
              }}
              className="w-full rounded-xl border border-[#E2DDD3] bg-[#FBF9F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#6F8273]"
            >
              {templates.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} ({t.category} — {t.style})
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-3 border-t border-[#EEE8DD] pt-4">
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#4F6153]">
              2. Nội dung sự kiện
            </label>

            {form.category === 'Thiệp cưới' ? (
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <span className="text-[11px] text-[#656E66]">Tên cô dâu</span>
                  <input
                    type="text"
                    value={form.bride_name}
                    onChange={(e) => setForm({ ...form, bride_name: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-[#E2DDD3] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <span className="text-[11px] text-[#656E66]">Tên chú rể</span>
                  <input
                    type="text"
                    value={form.groom_name}
                    onChange={(e) => setForm({ ...form, groom_name: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-[#E2DDD3] px-3 py-2 text-sm"
                  />
                </div>
              </div>
            ) : (
              <div>
                <span className="text-[11px] text-[#656E66]">Tên chủ nhân / Sự kiện</span>
                <input
                  type="text"
                  value={form.host_name}
                  onChange={(e) => setForm({ ...form, host_name: e.target.value })}
                  placeholder="Ví dụ: Tiệc Sinh Nhật Bé Mây"
                  className="mt-1 w-full rounded-xl border border-[#E2DDD3] px-3 py-2 text-sm"
                />
              </div>
            )}

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <span className="text-[11px] text-[#656E66]">Ngày tổ chức</span>
                <input
                  type="date"
                  value={form.event_date}
                  onChange={(e) => setForm({ ...form, event_date: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#E2DDD3] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <span className="text-[11px] text-[#656E66]">Giờ đón khách</span>
                <input
                  type="time"
                  value={form.event_time}
                  onChange={(e) => setForm({ ...form, event_time: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#E2DDD3] px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <span className="text-[11px] text-[#656E66]">Tên địa điểm</span>
              <input
                type="text"
                value={form.venue_name}
                onChange={(e) => setForm({ ...form, venue_name: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[#E2DDD3] px-3 py-2 text-sm"
              />
            </div>

            <div>
              <span className="text-[11px] text-[#656E66]">Địa chỉ chi tiết</span>
              <input
                type="text"
                value={form.venue_address}
                onChange={(e) => setForm({ ...form, venue_address: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[#E2DDD3] px-3 py-2 text-sm"
              />
            </div>

            <div>
              <span className="text-[11px] text-[#656E66]">Lời mời trên thiệp</span>
              <textarea
                rows={3}
                value={form.invitation_text}
                onChange={(e) => setForm({ ...form, invitation_text: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[#E2DDD3] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="space-y-3 border-t border-[#EEE8DD] pt-4">
            <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#4F6153]">
              <Palette className="h-3.5 w-3.5" />
              3. Màu sắc, Font & Ảnh cá nhân
            </label>

            <div className="flex flex-wrap gap-2">
              {COLOR_PRESETS.map((c) => (
                <button
                  key={c.label}
                  type="button"
                  onClick={() => setForm({ ...form, primary_color: c.primary, bg_color: c.bg })}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs ${
                    form.primary_color === c.primary ? 'border-[#2D332E] font-medium' : 'border-[#E2DDD3]'
                  }`}
                >
                  <span className="h-3 w-3 rounded-full" style={{ backgroundColor: c.primary }} />
                  {c.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-3">
              <div className="flex-1">
                <span className="flex items-center gap-1 text-[11px] text-[#656E66]">
                  <Type className="h-3 w-3" /> Font tiêu đề
                </span>
                <select
                  value={form.font_heading}
                  onChange={(e) => setForm({ ...form, font_heading: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#E2DDD3] px-3 py-2 text-xs"
                >
                  {FONT_OPTIONS.map((f) => <option key={f} value={f}>{f}</option>)}
                </select>
              </div>
              <div>
                <span className="text-[11px] text-[#656E66]">Màu tùy chọn</span>
                <input
                  type="color"
                  value={form.primary_color}
                  onChange={(e) => setForm({ ...form, primary_color: e.target.value })}
                  className="mt-1 block h-9 w-14 cursor-pointer rounded-lg border border-[#E2DDD3] p-0.5"
                />
              </div>
            </div>

            <div>
              <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[#6F8273]/50 bg-[#FBF9F5] px-4 py-2.5 text-xs font-medium text-[#4F6153] hover:bg-[#E6EDE7] transition">
                <Upload className="h-4 w-4" />
                {form.custom_image_data ? 'Thay đổi ảnh cá nhân' : 'Tải ảnh cá nhân lên thiệp'}
                <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
              </label>
              {form.custom_image_data && (
                <button
                  type="button"
                  onClick={() => setForm({ ...form, custom_image_data: '' })}
                  className="mt-1 text-[11px] text-[#9C6564] hover:underline"
                >
                  Gỡ ảnh đã tải
                </button>
              )}
            </div>
          </div>

          {/* Cá nhân hóa bằng Excel */}
          <div className="space-y-3 border-t border-[#EEE8DD] pt-4">
            <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#4F6153]">
              <FileSpreadsheet className="h-3.5 w-3.5" />
              4. Cá nhân hóa tên khách (Excel)
            </label>
            <div className="flex flex-wrap gap-2">
              <label className="flex-1 cursor-pointer inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#E6EDE7] px-3 py-2 text-xs font-medium text-[#4F6153] hover:bg-[#6F8273] hover:text-white transition">
                <Upload className="h-3.5 w-3.5" />
                Nhập file Excel
                <input type="file" accept=".xlsx,.xls,.csv" onChange={handleExcelUpload} className="hidden" />
              </label>
              <button
                type="button"
                onClick={downloadGuestTemplateExcel}
                className="inline-flex items-center gap-1 rounded-xl border border-[#E2DDD3] px-3 py-2 text-xs text-[#4C544D] hover:bg-[#F3EDE3]"
              >
                <Download className="h-3.5 w-3.5" />
                File mẫu
              </button>
            </div>
            <p className="text-[11px] text-[#656E66]">
              Đang nạp <strong>{excelGuests.length}</strong> khách mời để cá nhân hóa tên trên thiệp.
            </p>
          </div>
        </div>

        {/* Ở GIỮA: Bản xem trước thiệp */}
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-3xl border border-[#E6DFD3] bg-[#F3EDE3]/65 p-4 sm:p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4F6153]">
                <Users className="h-4 w-4" />
                Xem trước cá nhân hóa cho:
              </span>
              <select
                value={previewGuestIdx}
                onChange={(e) => setPreviewGuestIdx(Number(e.target.value))}
                className="rounded-full border border-[#E2DDD3] bg-white px-3 py-1 text-xs font-medium text-[#2D332E]"
              >
                {excelGuests.map((g, idx) => (
                  <option key={`${g.full_name}-${idx}`} value={idx}>
                    {g.full_name} ({g.guest_group})
                  </option>
                ))}
              </select>
            </div>

            <CardPreview
              title={form.title}
              category={form.category}
              brideName={form.bride_name}
              groomName={form.groom_name}
              hostName={form.host_name}
              guestName={activeGuestName}
              eventDate={form.event_date}
              eventTime={form.event_time}
              venueName={form.venue_name}
              venueAddress={form.venue_address}
              invitationText={form.invitation_text}
              customImageData={form.custom_image_data}
              bgColor={form.bg_color}
              primaryColor={form.primary_color}
              fontHeading={form.font_heading}
              motif={selectedTpl?.motif || 'sage-arch'}
            />
          </div>
        </div>

        {/* BÊN PHẢI: Thông tin & Giá tiền */}
        <div className="lg:col-span-3 space-y-5 rounded-3xl border border-[#E6DFD3] bg-white p-5 sm:p-6">
          <div>
            <h2 className="font-serif-display text-2xl font-semibold text-[#2D332E]">
              Chọn gói & Đặt thiệp
            </h2>
            <p className="text-xs text-[#656E66]">Giá niêm yết minh bạch theo từng gói sản phẩm</p>
          </div>

          <div className="space-y-2">
            {PACKAGES.map((pkg) => (
              <button
                key={pkg.name}
                type="button"
                onClick={() => setForm({ ...form, package_type: pkg.name })}
                className={`w-full rounded-2xl border p-3 text-left transition ${
                  form.package_type === pkg.name
                    ? 'border-[#6F8273] bg-[#E6EDE7]/70'
                    : 'border-[#E6DFD3] bg-[#FBF9F5] hover:border-[#6F8273]/50'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#2D332E]">{pkg.name}</span>
                  <span className="text-xs font-semibold text-[#4F6153]">{formatVND(pkg.price)}</span>
                </div>
                <p className="mt-0.5 text-[11px] text-[#656E66]">{pkg.desc}</p>
              </button>
            ))}
          </div>

          <div className="space-y-3 border-t border-[#EEE8DD] pt-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#4F6153]">
              Thông tin người đặt
            </p>
            <input
              type="text"
              placeholder="Họ và tên khách hàng *"
              value={form.customer_name}
              onChange={(e) => setForm({ ...form, customer_name: e.target.value })}
              className="w-full rounded-xl border border-[#E2DDD3] px-3 py-2 text-sm"
            />
            <input
              type="tel"
              placeholder="Số điện thoại Zalo *"
              value={form.customer_phone}
              onChange={(e) => setForm({ ...form, customer_phone: e.target.value })}
              className="w-full rounded-xl border border-[#E2DDD3] px-3 py-2 text-sm"
            />
            <input
              type="email"
              placeholder="Email (tùy chọn)"
              value={form.customer_email}
              onChange={(e) => setForm({ ...form, customer_email: e.target.value })}
              className="w-full rounded-xl border border-[#E2DDD3] px-3 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="Mã giới thiệu đối tác (nếu có)"
              value={form.referral_code}
              onChange={(e) => setForm({ ...form, referral_code: e.target.value })}
              className="w-full rounded-xl border border-[#E2DDD3] px-3 py-2 text-xs uppercase"
            />

            {user ? (
              <label className="flex items-start gap-2 rounded-xl bg-[#F3EDE3]/70 p-3 text-xs text-[#4C544D] cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.create_event}
                  onChange={(e) => setForm({ ...form, create_event: e.target.checked })}
                  className="mt-0.5 accent-[#6F8273]"
                />
                <span>
                  Tạo ngay không gian <strong>Quản lý sự kiện All-in-One</strong> kèm {excelGuests.length} khách đã nhập.
                </span>
              </label>
            ) : (
              <p className="text-[11px] text-[#656E66]">
                Mẹo: <Link to="/login" className="text-[#4F6153] underline">Đăng nhập tài khoản chủ tiệc</Link> để khởi tạo ngay bảng RSVP & Quản lý sự kiện từ thiết kế này.
              </p>
            )}
          </div>

          <div className="rounded-2xl bg-[#F3EDE3] p-4 flex items-center justify-between">
            <span className="text-xs font-medium text-[#4C544D]">Tổng cộng dự kiến</span>
            <span className="font-serif-display text-2xl font-semibold text-[#4F6153]">
              {formatVND(selectedPackage.price)}
            </span>
          </div>

          {error && (
            <div className="rounded-xl bg-[#F5E4E2] px-3.5 py-2.5 text-xs text-[#7B4543]">
              {error}
            </div>
          )}

          {feedback && (
            <div className="rounded-2xl border border-[#6F8273]/30 bg-[#E6EDE7] p-4 space-y-2 text-xs text-[#2D332E]">
              <div className="flex items-center gap-1.5 font-semibold text-[#4F6153]">
                <CheckCircle2 className="h-4 w-4" />
                {feedback.type === 'ordered'
                  ? `Đã gửi yêu cầu đặt hàng #${feedback.design.id}!`
                  : `Đã lưu bản thiết kế #${feedback.design.id}!`}
              </div>
              {feedback.event && (
                <div className="pt-1 space-y-1">
                  <p>Sự kiện quản lý đã sẵn sàng:</p>
                  <Link
                    to="/dashboard"
                    className="inline-block rounded-full bg-[#6F8273] px-3.5 py-1.5 text-white font-medium"
                  >
                    Mở Quản lý sự kiện →
                  </Link>
                </div>
              )}
            </div>
          )}

          <div className="space-y-2.5">
            <button
              type="button"
              disabled={saving}
              onClick={() => handleSubmitDesign('ordered')}
              className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#6F8273] py-3 text-sm font-medium text-white hover:bg-[#4F6153] disabled:opacity-60 transition"
            >
              <Send className="h-4 w-4" />
              {saving ? 'Đang xử lý...' : 'Gửi yêu cầu đặt hàng'}
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => handleSubmitDesign('saved')}
              className="w-full inline-flex items-center justify-center gap-2 rounded-full border border-[#6F8273] py-2.5 text-xs font-medium text-[#4F6153] hover:bg-[#E6EDE7] disabled:opacity-60 transition"
            >
              <Save className="h-3.5 w-3.5" />
              Lưu thiết kế
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
