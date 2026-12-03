import React from 'react';
import { Calendar, Clock, MapPin, Heart } from 'lucide-react';
import { formatDateVN } from '../utils/format';

function CardMotif({ motif = 'sage-arch', accentColor = '#6F8273' }) {
  if (motif === 'peony-wreath') {
    return (
      <svg viewBox="0 0 220 46" className="mx-auto h-10 w-44" fill="none">
        <path d="M20 23C55 23 70 8 110 8C150 8 165 23 200 23" stroke={accentColor} strokeWidth="1.2" strokeOpacity="0.55" />
        <circle cx="110" cy="14" r="6" fill="#EED6D3" stroke={accentColor} strokeWidth="1.2" />
        <circle cx="96" cy="18" r="4" fill="#F5E4E2" stroke={accentColor} strokeWidth="1" />
        <circle cx="124" cy="18" r="4" fill="#F5E4E2" stroke={accentColor} strokeWidth="1" />
        <path d="M72 20C82 14 88 26 96 20M124 20C132 26 138 14 148 20" stroke={accentColor} strokeWidth="1.1" strokeLinecap="round" />
      </svg>
    );
  }
  if (motif === 'luxury-crest') {
    return (
      <svg viewBox="0 0 180 48" className="mx-auto h-10 w-40" fill="none">
        <path d="M20 24H72M108 24H160" stroke={accentColor} strokeWidth="1" strokeOpacity="0.6" />
        <polygon points="90,6 104,24 90,42 76,24" stroke={accentColor} strokeWidth="1.3" fill={accentColor} fillOpacity="0.08" />
        <circle cx="90" cy="24" r="3" fill={accentColor} />
      </svg>
    );
  }
  if (motif === 'wax-seal') {
    return (
      <svg viewBox="0 0 180 48" className="mx-auto h-10 w-40" fill="none">
        <line x1="18" y1="24" x2="70" y2="24" stroke={accentColor} strokeWidth="1" strokeDasharray="3 3" />
        <circle cx="90" cy="24" r="13" fill={accentColor} fillOpacity="0.16" stroke={accentColor} strokeWidth="1.4" />
        <path d="M86 24L90 19L94 24L90 29Z" fill={accentColor} />
        <line x1="110" y1="24" x2="162" y2="24" stroke={accentColor} strokeWidth="1" strokeDasharray="3 3" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 200 44" className="mx-auto h-9 w-40" fill="none">
      <path d="M24 22H80M120 22H176" stroke={accentColor} strokeWidth="1" strokeOpacity="0.5" />
      <path d="M100 7C100 16 93 22 86 22C93 22 100 28 100 37C100 28 107 22 114 22C107 22 100 16 100 7Z" fill={accentColor} fillOpacity="0.2" stroke={accentColor} strokeWidth="1.2" />
    </svg>
  );
}

export default function CardPreview({
  title = 'Trân Trọng Kính Mời',
  category = 'Thiệp cưới',
  brideName = 'Minh Anh',
  groomName = 'Hoàng Nam',
  hostName = '',
  guestName = '',
  eventDate = '2026-12-20',
  eventTime = '18:00',
  venueName = 'Sảnh Thảo Mộc — White Palace',
  venueAddress = '194 Hoàng Văn Thụ, Phú Nhuận, TP.HCM',
  invitationText = 'Sự hiện diện của Quý khách là niềm vinh hạnh lớn lao cho gia đình chúng tôi.',
  customImageData = '',
  bgColor = '#FBF9F5',
  primaryColor = '#6F8273',
  textColor = '#2D332E',
  fontHeading = 'Cormorant Garamond',
  motif = 'sage-arch',
  compact = false,
}) {
  const headingStyle = {
    fontFamily: `'${fontHeading}', Georgia, serif`,
    color: textColor,
  };

  const isWedding = category === 'Thiệp cưới';

  return (
    <div
      className={`relative overflow-hidden rounded-[28px] border transition-all card-shadow ${
        compact ? 'p-5' : 'p-7 sm:p-10'
      }`}
      style={{
        backgroundColor: bgColor,
        borderColor: `${primaryColor}35`,
        color: textColor,
      }}
    >
      {/* Inner double frame */}
      <div
        className="pointer-events-none absolute inset-3 rounded-[22px] border"
        style={{ borderColor: `${primaryColor}28` }}
      />

      <div className="relative z-10 text-center space-y-4">
        <p
          className="text-[11px] font-semibold uppercase tracking-[0.26em]"
          style={{ color: primaryColor }}
        >
          {category} • YÊN Paper & Card
        </p>

        <CardMotif motif={motif} accentColor={primaryColor} />

        {guestName && (
          <div
            className="mx-auto inline-block rounded-full px-4 py-1.5 text-xs font-medium"
            style={{
              backgroundColor: `${primaryColor}16`,
              color: primaryColor,
            }}
          >
            Trân trọng kính mời: <strong className="font-semibold">{guestName}</strong>
          </div>
        )}

        {customImageData && (
          <div className="mx-auto max-w-[230px] overflow-hidden rounded-2xl border p-1.5 bg-white/70" style={{ borderColor: `${primaryColor}30` }}>
            <img
              src={customImageData}
              alt="Ảnh kỷ niệm sự kiện"
              className="h-36 w-full rounded-xl object-cover"
            />
          </div>
        )}

        <div className="space-y-1">
          <p className="text-xs uppercase tracking-widest opacity-70">{title}</p>
          {isWedding ? (
            <h3
              style={headingStyle}
              className={compact ? 'text-2xl font-semibold leading-tight' : 'text-3xl sm:text-4xl font-semibold leading-tight'}
            >
              {brideName || 'Cô dâu'} <span className="inline-block text-xl align-middle mx-1" style={{ color: primaryColor }}>&amp;</span> {groomName || 'Chú rể'}
            </h3>
          ) : (
            <h3
              style={headingStyle}
              className={compact ? 'text-2xl font-semibold leading-tight' : 'text-3xl sm:text-4xl font-semibold leading-tight'}
            >
              {hostName || brideName || title}
            </h3>
          )}
        </div>

        <p className={`mx-auto max-w-md leading-relaxed opacity-85 ${compact ? 'text-xs line-clamp-2' : 'text-sm'}`}>
          {invitationText}
        </p>

        <div
          className={`mx-auto max-w-sm rounded-2xl border px-4 py-3 text-left space-y-1.5 ${compact ? 'text-[11px]' : 'text-xs'}`}
          style={{
            backgroundColor: 'rgba(255,255,255,0.65)',
            borderColor: `${primaryColor}25`,
          }}
        >
          <div className="flex items-center gap-2">
            <Calendar className="h-3.5 w-3.5 shrink-0" style={{ color: primaryColor }} />
            <span>Ngày tổ chức: <strong>{formatDateVN(eventDate)}</strong></span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="h-3.5 w-3.5 shrink-0" style={{ color: primaryColor }} />
            <span>Thời gian: <strong>{eventTime}</strong></span>
          </div>
          <div className="flex items-start gap-2">
            <MapPin className="h-3.5 w-3.5 shrink-0 mt-0.5" style={{ color: primaryColor }} />
            <div>
              <p className="font-semibold">{venueName}</p>
              {venueAddress && !compact && <p className="opacity-75">{venueAddress}</p>}
            </div>
          </div>
        </div>

        {!compact && (
          <div className="pt-2 flex items-center justify-center gap-1.5 text-[11px] opacity-65">
            <Heart className="h-3 w-3" style={{ color: primaryColor }} />
            <span>Tích hợp xác nhận RSVP & chỉ đường thông minh</span>
          </div>
        )}
      </div>
    </div>
  );
}
