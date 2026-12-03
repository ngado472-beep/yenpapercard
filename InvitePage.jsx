import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  MapPin, Calendar, Clock, Check, X as XIcon,
  Share2, Copy, Heart, MessageCircle, ExternalLink, Info
} from 'lucide-react';
import { apiRequest } from '../utils/api';
import { formatDateVN, getZaloShareUrl, getMessengerShareUrl } from '../utils/format';
import CardPreview from '../components/CardPreview';

export default function InvitePage() {
  const { slug, token } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [rsvpStatus, setRsvpStatus] = useState('');
  const [attendeeCount, setAttendeeCount] = useState(1);
  const [wishMessage, setWishMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [savedNotice, setSavedNotice] = useState('');
  const [copied, setCopied] = useState(false);

  const loadInvite = async () => {
    setLoading(true);
    try {
      const endpoint = token ? `/api/invite/${slug}/${token}` : `/api/invite/${slug}`;
      const res = await apiRequest(endpoint);
      setData(res);
      if (res.guest) {
        setFullName(res.guest.full_name || '');
        setRsvpStatus(res.guest.rsvp_status === 'pending' ? '' : res.guest.rsvp_status);
        setAttendeeCount(res.guest.attendee_count || 1);
        setWishMessage(res.guest.wish_message || '');
      }
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInvite();
  }, [slug, token]);

  const handleRsvp = async (chosenStatus) => {
    setSavedNotice('');
    setError('');
    if (!token && !fullName.trim()) {
      setError('Vui lòng nhập tên của Quý khách để gia đình tiện đón tiếp.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiRequest(`/api/invite/${slug}/rsvp`, {
        method: 'POST',
        body: JSON.stringify({
          token: token || undefined,
          full_name: fullName.trim(),
          phone: phone.trim(),
          rsvp_status: chosenStatus,
          attendee_count: chosenStatus === 'attending' ? attendeeCount : 0,
          wish_message: wishMessage.trim(),
        }),
      });
      setRsvpStatus(res.guest.rsvp_status);
      setSavedNotice(
        res.updated
          ? 'Đã cập nhật lại xác nhận tham dự của Quý khách. Xin chân thành cảm ơn!'
          : 'Đã ghi nhận xác nhận tham dự của Quý khách. Rất hân hạnh được đón tiếp!'
      );
      await loadInvite();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const currentUrl = typeof window !== 'undefined' ? window.location.href : '';

  const copyLink = async () => {
    if (!currentUrl) return;
    await navigator.clipboard.writeText(currentUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center text-base text-[#656E66]">
        Đang mở tấm thiệp mời của bạn...
      </div>
    );
  }

  if (!data?.event) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center space-y-4">
        <p className="text-lg font-medium text-[#7B4543]">{error || 'Không tìm thấy thiệp mời.'}</p>
        <Link to="/" className="inline-block rounded-full bg-[#6F8273] px-6 py-3 text-sm text-white">
          Về Trang chủ YÊN
        </Link>
      </div>
    );
  }

  const { event, guest } = data;

  return (
    <div className="paper-grain min-h-screen py-8 sm:py-12">
      <div className="mx-auto max-w-3xl px-4 space-y-8">
        {event.is_demo && (
          <div className="flex items-center gap-2 rounded-2xl border border-[#6F8273]/30 bg-[#E6EDE7] px-4 py-3 text-xs text-[#4F6153]">
            <Info className="h-4 w-4 shrink-0" />
            <span>Đây là <strong>thiệp mời mẫu thuyết trình</strong>. Khách mời có thể bấm xác nhận RSVP thật để kiểm tra đồng bộ dữ liệu sang bảng Quản lý sự kiện.</span>
          </div>
        )}

        {/* Thiệp điện tử cá nhân hóa */}
        <CardPreview
          title={event.title}
          category={event.event_type}
          brideName={event.bride_name}
          groomName={event.groom_name}
          guestName={guest?.full_name || fullName}
          eventDate={event.event_date}
          eventTime={event.event_time}
          venueName={event.venue_name}
          venueAddress={event.venue_address}
          invitationText={event.invitation_text}
          customImageData={event.gallery?.[0] || ''}
          bgColor={event.bg_color}
          primaryColor={event.primary_color}
          fontHeading={event.font_heading}
        />

        {/* Thông tin địa điểm & Google Maps + Chia sẻ */}
        <section className="rounded-3xl border border-[#E6DFD3] bg-white p-6 sm:p-8 space-y-5 shadow-xs">
          <div className="grid gap-4 sm:grid-cols-2 text-base text-[#2D332E]">
            <div className="flex items-start gap-3">
              <Calendar className="h-5 w-5 shrink-0 text-[#6F8273] mt-1" />
              <div>
                <p className="text-xs uppercase tracking-wider text-[#656E66]">Ngày tổ chức</p>
                <p className="font-semibold text-lg">{formatDateVN(event.event_date)}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Clock className="h-5 w-5 shrink-0 text-[#6F8273] mt-1" />
              <div>
                <p className="text-xs uppercase tracking-wider text-[#656E66]">Giờ đón khách</p>
                <p className="font-semibold text-lg">{event.event_time}</p>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-3 rounded-2xl bg-[#FBF9F5] p-4 border border-[#E7E1D7] sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <MapPin className="h-5 w-5 shrink-0 text-[#C78A88] mt-1" />
              <div>
                <p className="font-semibold text-base text-[#2D332E]">{event.venue_name}</p>
                <p className="text-sm text-[#5C645D]">{event.venue_address}</p>
              </div>
            </div>
            {event.maps_url && (
              <a
                href={event.maps_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-[#6F8273] px-5 py-3 text-sm font-medium text-white hover:bg-[#4F6153] transition"
              >
                Mở Google Maps
                <ExternalLink className="h-4 w-4" />
              </a>
            )}
          </div>

          {/* Lịch trình buổi tiệc */}
          {event.schedule?.length > 0 && (
            <div className="space-y-3 pt-2">
              <h2 className="font-serif-display text-2xl font-semibold text-[#2D332E]">Lịch trình buổi tiệc</h2>
              <div className="space-y-2.5">
                {event.schedule.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-4 rounded-2xl bg-[#F3EDE3]/60 px-4 py-3 text-sm sm:text-base">
                    <span className="font-semibold text-[#4F6153] min-w-[60px]">{item.time}</span>
                    <span className="text-[#2D332E]">{item.activity}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Thư viện ảnh */}
          {event.gallery?.length > 1 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
              {event.gallery.map((img, i) => (
                <img key={i} src={img} alt="Khoảnh khắc sự kiện" className="h-36 w-full rounded-2xl object-cover" />
              ))}
            </div>
          )}
        </section>

        {/* RSVP — Tối ưu cho người lớn tuổi: chữ to rõ, ít thao tác, 2 nút lớn */}
        <section className="rounded-3xl border-2 border-[#6F8273]/40 bg-white p-6 sm:p-8 space-y-6 shadow-sm">
          <div className="text-center space-y-2">
            <h2 className="font-serif-display text-3xl sm:text-4xl font-semibold text-[#2D332E]">
              Xác nhận tham dự
            </h2>
            <p className="text-base text-[#5C645D]">
              {guest
                ? `Kính mời ${guest.full_name} chọn một trong hai nút bên dưới (không cần tải ứng dụng).`
                : 'Quý khách vui lòng điền tên và bấm chọn nút xác nhận bên dưới.'}
            </p>
          </div>

          {!guest && (
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-[#2D332E] mb-1">Họ và tên Quý khách *</label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Ví dụ: Bác Nguyễn Văn An"
                  className="w-full rounded-2xl border border-[#D8D1C5] bg-[#FBF9F5] px-4 py-3.5 text-base outline-none focus:border-[#6F8273]"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#2D332E] mb-1">Số điện thoại (tùy chọn)</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="09xx xxx xxx"
                  className="w-full rounded-2xl border border-[#D8D1C5] bg-[#FBF9F5] px-4 py-3.5 text-base outline-none focus:border-[#6F8273]"
                />
              </div>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-[#2D332E] mb-1">
                Số người tham dự (nếu có mặt)
              </label>
              <select
                value={attendeeCount}
                onChange={(e) => setAttendeeCount(Number(e.target.value))}
                className="w-full rounded-2xl border border-[#D8D1C5] bg-[#FBF9F5] px-4 py-3.5 text-base font-medium"
              >
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <option key={n} value={n}>{n} người</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-[#2D332E] mb-1">
                Lời chúc gửi đến gia đình (tùy chọn)
              </label>
              <input
                type="text"
                value={wishMessage}
                onChange={(e) => setWishMessage(e.target.value)}
                placeholder="Chúc hai bạn trăm năm hạnh phúc!"
                className="w-full rounded-2xl border border-[#D8D1C5] bg-[#FBF9F5] px-4 py-3.5 text-base"
              />
            </div>
          </div>

          {/* 2 nút lớn theo đúng Part E */}
          <div className="grid gap-4 sm:grid-cols-2 pt-2">
            <button
              type="button"
              disabled={submitting}
              onClick={() => handleRsvp('attending')}
              className={`flex min-h-[68px] items-center justify-center gap-3 rounded-2xl px-6 py-4 text-xl font-bold tracking-wide transition shadow-sm ${
                rsvpStatus === 'attending'
                  ? 'bg-[#4F6153] text-white ring-4 ring-[#6F8273]/30'
                  : 'bg-[#6F8273] text-white hover:bg-[#4F6153]'
              }`}
            >
              <Check className="h-7 w-7" />
              THAM DỰ
            </button>

            <button
              type="button"
              disabled={submitting}
              onClick={() => handleRsvp('declined')}
              className={`flex min-h-[68px] items-center justify-center gap-3 rounded-2xl border-2 px-6 py-4 text-xl font-bold tracking-wide transition ${
                rsvpStatus === 'declined'
                  ? 'border-[#9C6564] bg-[#C78A88] text-white ring-4 ring-[#EED6D3]'
                  : 'border-[#C78A88] bg-[#FDF8F7] text-[#8F5654] hover:bg-[#F5E4E2]'
              }`}
            >
              <XIcon className="h-7 w-7" />
              KHÔNG THAM DỰ
            </button>
          </div>

          {error && (
            <div className="rounded-2xl bg-[#F5E4E2] px-4 py-3 text-sm font-medium text-[#7B4543]">
              {error}
            </div>
          )}

          {savedNotice && (
            <div className="rounded-2xl bg-[#E6EDE7] px-4 py-3.5 text-sm font-medium text-[#3D5242]">
              {savedNotice} (Bạn vẫn có thể nhấn chọn lại nếu kế hoạch thay đổi.)
            </div>
          )}
        </section>

        {/* Lời chúc từ khách mời & Nút chia sẻ */}
        <section className="rounded-3xl border border-[#E6DFD3] bg-white p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-serif-display text-2xl font-semibold text-[#2D332E] flex items-center gap-2">
              <Heart className="h-5 w-5 text-[#C78A88]" />
              Lời chúc thân thương
            </h3>
            <div className="flex flex-wrap gap-2">
              <a
                href={getZaloShareUrl(currentUrl, event.title)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#E6EDE7] px-4 py-2 text-xs font-medium text-[#4F6153] hover:bg-[#6F8273] hover:text-white transition"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                Chia sẻ Zalo
              </a>
              <a
                href={getMessengerShareUrl(currentUrl)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#F5E4E2] px-4 py-2 text-xs font-medium text-[#8C5250]"
              >
                <Share2 className="h-3.5 w-3.5" />
                Messenger
              </a>
              <button
                type="button"
                onClick={copyLink}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#E2DDD3] px-4 py-2 text-xs font-medium text-[#2D332E]"
              >
                <Copy className="h-3.5 w-3.5" />
                {copied ? 'Đã sao chép!' : 'Chép link thiệp'}
              </button>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {(event.wishes || []).map((w, idx) => (
              <div key={idx} className="rounded-2xl bg-[#FBF9F5] border border-[#EDE7DC] p-4">
                <p className="text-sm font-semibold text-[#4F6153]">{w.full_name}</p>
                <p className="mt-1 text-sm text-[#454D46] italic">“{w.wish_message}”</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
