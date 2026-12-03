import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Eye, Sparkles, X } from 'lucide-react';
import { apiRequest } from '../utils/api';
import { formatVND } from '../utils/format';
import CardPreview from '../components/CardPreview';

const CATEGORIES = ['Tất cả', 'Thiệp cưới', 'Thiệp sinh nhật', 'Thiệp kỷ niệm', 'Thiệp khai trương', 'Thiệp sự kiện'];
const STYLES = ['Tất cả', 'Minimalist', 'Floral', 'Luxury', 'Vintage', 'Pastel'];

export default function TemplatesPage() {
  const [templates, setTemplates] = useState([]);
  const [category, setCategory] = useState('Tất cả');
  const [style, setStyle] = useState('Tất cả');
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (category !== 'Tất cả') params.set('category', category);
    if (style !== 'Tất cả') params.set('style', style);
    if (query.trim()) params.set('q', query.trim());

    apiRequest(`/api/templates?${params.toString()}`)
      .then((res) => setTemplates(res.templates || []))
      .catch(() => setTemplates([]))
      .finally(() => setLoading(false));
  }, [category, style, query]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl text-center space-y-3">
        <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[#6F8273]">
          Thư viện thiết kế YÊN
        </span>
        <h1 className="font-serif-display text-4xl font-semibold text-[#2D332E] sm:text-5xl">
          Bộ sưu tập Mẫu thiệp
        </h1>
        <p className="text-sm text-[#5C645D]">
          Khám phá 15 mẫu thiệp chọn lọc theo từng dịp trọng đại và phong cách thẩm mỹ thanh lịch.
        </p>
      </div>

      {/* Bộ lọc & Tìm kiếm */}
      <div className="mt-10 rounded-3xl border border-[#E6DFD3] bg-white p-5 sm:p-6 space-y-5 shadow-xs">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#656E66]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm theo tên mẫu, phong cách hoặc dịp sự kiện..."
            className="w-full rounded-full border border-[#E2DDD3] bg-[#FBF9F5] py-3 pl-11 pr-4 text-sm text-[#2D332E] outline-none focus:border-[#6F8273]"
          />
        </div>

        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-2 text-xs font-semibold uppercase tracking-wider text-[#656E66]">Dịp:</span>
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                  category === cat
                    ? 'bg-[#6F8273] text-white'
                    : 'bg-[#F3EDE3] text-[#4C544D] hover:bg-[#E6EDE7]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-2 text-xs font-semibold uppercase tracking-wider text-[#656E66]">Phong cách:</span>
            {STYLES.map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStyle(st)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                  style === st
                    ? 'bg-[#C78A88] text-white'
                    : 'border border-[#E2DDD3] bg-white text-[#4C544D] hover:bg-[#F5E4E2]'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Lưới mẫu thiệp */}
      {loading ? (
        <div className="py-16 text-center text-sm text-[#656E66]">Đang tải thư viện mẫu thiệp...</div>
      ) : templates.length === 0 ? (
        <div className="mt-10 rounded-3xl border border-dashed border-[#D6CFC2] bg-white p-12 text-center space-y-3">
          <p className="text-sm text-[#656E66]">Không tìm thấy mẫu thiệp phù hợp với bộ lọc hiện tại.</p>
          <button
            type="button"
            onClick={() => { setCategory('Tất cả'); setStyle('Tất cả'); setQuery(''); }}
            className="rounded-full bg-[#6F8273] px-5 py-2 text-xs font-medium text-white"
          >
            Đặt lại bộ lọc
          </button>
        </div>
      ) : (
        <div className="mt-8 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {templates.map((tpl) => (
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
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <span className="rounded-full bg-[#E6EDE7] px-2.5 py-0.5 text-[11px] font-medium text-[#4F6153]">
                        {tpl.category}
                      </span>
                      <span className="rounded-full bg-[#F5E4E2] px-2.5 py-0.5 text-[11px] font-medium text-[#8C5250]">
                        {tpl.style}
                      </span>
                    </div>
                    <span className="text-sm font-semibold text-[#4F6153]">{formatVND(tpl.price)}</span>
                  </div>
                  <h2 className="font-serif-display text-2xl font-semibold text-[#2D332E]">{tpl.name}</h2>
                  <p className="text-xs leading-relaxed text-[#656E66]">{tpl.description}</p>
                </div>
              </div>

              <div className="mt-5 flex gap-2.5">
                <button
                  type="button"
                  onClick={() => setSelected(tpl)}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-[#E2DDD3] bg-[#FBF9F5] py-2.5 text-xs font-medium text-[#2D332E] hover:border-[#6F8273] transition"
                >
                  <Eye className="h-3.5 w-3.5" />
                  Xem chi tiết
                </button>
                <Link
                  to={`/tu-thiet-ke?template=${tpl.slug}`}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#6F8273] py-2.5 text-xs font-medium text-white hover:bg-[#4F6153] transition"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Sử dụng mẫu
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal xem chi tiết mẫu */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-xs">
          <div className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-[#E2DDD3] bg-[#FBF9F5] p-6 sm:p-8 shadow-2xl">
            <button
              type="button"
              onClick={() => setSelected(null)}
              aria-label="Đóng xem chi tiết"
              className="absolute right-5 top-5 rounded-full bg-white p-2 text-[#656E66] shadow-xs hover:text-[#2D332E]"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="grid gap-8 md:grid-cols-2 items-center">
              <CardPreview
                title={selected.name}
                category={selected.category}
                bgColor={selected.bg_color}
                primaryColor={selected.accent_color}
                textColor={selected.text_color}
                fontHeading={selected.font_heading}
                motif={selected.motif}
                invitationText={selected.default_message}
              />

              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-[#E6EDE7] px-3 py-1 text-xs font-medium text-[#4F6153]">
                    {selected.category}
                  </span>
                  <span className="rounded-full bg-[#F5E4E2] px-3 py-1 text-xs font-medium text-[#8C5250]">
                    {selected.style}
                  </span>
                </div>
                <h3 className="font-serif-display text-3xl font-semibold text-[#2D332E]">{selected.name}</h3>
                <p className="text-xl font-semibold text-[#4F6153]">{formatVND(selected.price)}</p>
                <p className="text-sm leading-relaxed text-[#525A53]">{selected.description}</p>

                <div className="rounded-2xl bg-[#F3EDE3] p-4 text-xs text-[#4C544D] space-y-1.5">
                  <p>• Tùy chỉnh tên cô dâu/chú rể, ngày giờ, địa điểm & lời mời theo thời gian thực.</p>
                  <p>• Hỗ trợ cá nhân hóa tên từng khách mời từ file Excel.</p>
                  <p>• Tích hợp sẵn RSVP 1 chạm và chỉ đường Google Maps.</p>
                </div>

                <div className="flex gap-3 pt-2">
                  <Link
                    to={`/tu-thiet-ke?template=${selected.slug}`}
                    className="flex-1 rounded-full bg-[#6F8273] py-3 text-center text-sm font-medium text-white hover:bg-[#4F6153] transition"
                  >
                    Tùy chỉnh mẫu này ngay
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
