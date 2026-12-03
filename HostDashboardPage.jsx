import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users, BellRing, BookOpen, Shield, Plus, Upload, Download,
  Trash2, ExternalLink, Copy, AlertTriangle, CheckCircle2,
  Search, Edit3, Save, Table2, MessageCircle
} from 'lucide-react';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Doughnut } from 'react-chartjs-2';
import { apiRequest } from '../utils/api';
import { formatVND, formatDateVN, getZaloShareUrl } from '../utils/format';
import { exportToExcel, downloadGuestTemplateExcel, parseGuestExcelFile } from '../utils/excel';

ChartJS.register(ArcElement, Tooltip, Legend);

export default function HostDashboardPage({ user }) {
  const [events, setEvents] = useState([]);
  const [selectedEventId, setSelectedEventId] = useState(null);
  const [overview, setOverview] = useState(null);
  const [activeTab, setActiveTab] = useState('pre'); // pre | check | post | security
  const [loading, setLoading] = useState(true);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // New event modal
  const [showNewEvent, setShowNewEvent] = useState(false);
  const [newEvent, setNewEvent] = useState({
    title: '',
    bride_name: '',
    groom_name: '',
    event_date: '2026-12-30',
    event_time: '18:00',
    venue_name: '',
    venue_address: '',
  });

  // Pre-Event guest form
  const [guestForm, setGuestForm] = useState({ full_name: '', guest_group: 'Bạn bè', phone: '', attendee_count: 1, notes: '' });
  const [guestSearch, setGuestSearch] = useState('');
  const [copiedToken, setCopiedToken] = useState('');

  // Pre-Check state
  const [remForm, setRemForm] = useState({
    guest_id: '',
    days_before: 2,
    channel: 'Zalo ZNS',
    message_content: 'YÊN Paper & Card kính nhắc: Sự kiện sắp diễn ra trong 2 ngày tới. Anh/Chị vui lòng xác nhận tham dự giúp gia đình chuẩn bị chu đáo nhé.',
  });
  const [tableConfig, setTableConfig] = useState({ max_per_table: 10, reserve_tables: 2 });

  // Post-Event Gift & Thank-You state
  const [giftForm, setGiftForm] = useState({ guest_name: '', relationship: 'Bạn bè', amount: '', gift_item: '', notes: '' });
  const [editingGiftId, setEditingGiftId] = useState(null);
  const [giftSearch, setGiftSearch] = useState('');
  const [giftFilter, setGiftFilter] = useState('Tất cả');
  const [tyForm, setTyForm] = useState({ recipient_name: '', amount_or_gift: '', occasion: '', remind_date: '2027-02-15', notes: '' });

  const loadEvents = async () => {
    setLoading(true);
    try {
      const res = await apiRequest('/api/events');
      const list = res.events || [];
      setEvents(list);
      if (list.length > 0 && !selectedEventId) {
        setSelectedEventId(list[0].id);
      } else if (list.length === 0) {
        setOverview(null);
      }
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  const loadOverview = async (evId) => {
    if (!evId) return;
    try {
      const res = await apiRequest(`/api/events/${evId}/overview`);
      setOverview(res);
      setTableConfig({
        max_per_table: res.event.max_per_table,
        reserve_tables: res.event.reserve_tables,
      });
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  useEffect(() => {
    loadEvents();
  }, []);

  useEffect(() => {
    if (selectedEventId) loadOverview(selectedEventId);
  }, [selectedEventId]);

  const notify = (msg) => {
    setStatusMsg(msg);
    setErrorMsg('');
    setTimeout(() => setStatusMsg(''), 3500);
  };

  const handleCreateEvent = async (e) => {
    e.preventDefault();
    try {
      const res = await apiRequest('/api/events', {
        method: 'POST',
        body: JSON.stringify(newEvent),
      });
      setShowNewEvent(false);
      setNewEvent({ title: '', bride_name: '', groom_name: '', event_date: '2026-12-30', event_time: '18:00', venue_name: '', venue_address: '' });
      await loadEvents();
      setSelectedEventId(res.event.id);
      notify('Đã tạo sự kiện mới thành công.');
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  const handleAddGuest = async (e) => {
    e.preventDefault();
    if (!guestForm.full_name.trim()) return;
    try {
      await apiRequest(`/api/events/${selectedEventId}/guests`, {
        method: 'POST',
        body: JSON.stringify(guestForm),
      });
      setGuestForm({ full_name: '', guest_group: 'Bạn bè', phone: '', attendee_count: 1, notes: '' });
      await loadOverview(selectedEventId);
      notify('Đã thêm khách mời và tạo link cá nhân hóa.');
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  const handleImportGuestsExcel = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const parsed = await parseGuestExcelFile(file);
      if (!parsed.length) return setErrorMsg('File Excel chưa có dữ liệu khách mời.');
      await apiRequest(`/api/events/${selectedEventId}/guests`, {
        method: 'POST',
        body: JSON.stringify({ guests: parsed }),
      });
      await loadOverview(selectedEventId);
      notify(`Đã nhập ${parsed.length} khách mời từ Excel.`);
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  const handleDeleteGuest = async (guestId) => {
    await apiRequest(`/api/events/${selectedEventId}/guests/${guestId}`, { method: 'DELETE' });
    await loadOverview(selectedEventId);
  };

  const handleUpdateGuestStatus = async (guest, nextStatus) => {
    await apiRequest(`/api/events/${selectedEventId}/guests/${guest.id}`, {
      method: 'PUT',
      body: JSON.stringify({
        rsvp_status: nextStatus,
        attendee_count: nextStatus === 'declined' ? 0 : Math.max(1, guest.attendee_count || 1),
      }),
    });
    await loadOverview(selectedEventId);
  };

  const handleExportGuestsExcel = () => {
    if (!overview) return;
    const rows = overview.guests.map((g, i) => ({
      STT: i + 1,
      'Tên khách': g.full_name,
      'Nhóm khách': g.guest_group,
      'Số điện thoại': g.phone,
      'Số người tham dự': g.attendee_count,
      'Trạng thái RSVP': g.rsvp_status === 'attending' ? 'Tham dự' : g.rsvp_status === 'declined' ? 'Không tham dự' : 'Chưa phản hồi',
      'Ghi chú': g.notes,
      'Link cá nhân': `${window.location.origin}/invite/${overview.event.slug}/${g.token}`,
    }));
    exportToExcel([{ name: 'KhachMoi', rows }], `danh-sach-khach-${overview.event.slug}.xlsx`);
  };

  const handleCreateReminder = async (e) => {
    e.preventDefault();
    try {
      await apiRequest(`/api/events/${selectedEventId}/reminders`, {
        method: 'POST',
        body: JSON.stringify(remForm),
      });
      await loadOverview(selectedEventId);
      notify('Đã lưu lịch nhắc Pre-Check (Chế độ Demo — chưa kết nối API gửi thật).');
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  const handleSaveTableConfig = async () => {
    try {
      await apiRequest(`/api/events/${selectedEventId}`, {
        method: 'PUT',
        body: JSON.stringify(tableConfig),
      });
      await loadOverview(selectedEventId);
      notify('Đã cập nhật cấu hình tính số bàn tiệc.');
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  const handleSaveGift = async (e) => {
    e.preventDefault();
    try {
      if (editingGiftId) {
        await apiRequest(`/api/events/${selectedEventId}/gifts/${editingGiftId}`, {
          method: 'PUT',
          body: JSON.stringify({ ...giftForm, amount: Number(giftForm.amount || 0) }),
        });
        setEditingGiftId(null);
        notify('Đã cập nhật mục tiền mừng.');
      } else {
        await apiRequest(`/api/events/${selectedEventId}/gifts`, {
          method: 'POST',
          body: JSON.stringify({ ...giftForm, amount: Number(giftForm.amount || 0) }),
        });
        notify('Đã ghi nhận vào sổ tay tiền mừng.');
      }
      setGiftForm({ guest_name: '', relationship: 'Bạn bè', amount: '', gift_item: '', notes: '' });
      await loadOverview(selectedEventId);
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  const handleDeleteGift = async (giftId) => {
    await apiRequest(`/api/events/${selectedEventId}/gifts/${giftId}`, { method: 'DELETE' });
    await loadOverview(selectedEventId);
  };

  const handleExportGiftsExcel = () => {
    if (!overview) return;
    const rows = overview.gifts.map((g, i) => ({
      STT: i + 1,
      'Tên khách': g.guest_name,
      'Mối quan hệ': g.relationship,
      'Tiền mừng (VNĐ)': g.amount,
      'Quà tặng': g.gift_item,
      'Ghi chú': g.notes,
    }));
    exportToExcel([{ name: 'SoTayTienMung', rows }], `so-tay-tien-mung-${overview.event.slug}.xlsx`);
  };

  const handleAddThankYou = async (e) => {
    e.preventDefault();
    try {
      await apiRequest(`/api/events/${selectedEventId}/thank-you`, {
        method: 'POST',
        body: JSON.stringify(tyForm),
      });
      setTyForm({ recipient_name: '', amount_or_gift: '', occasion: '', remind_date: '2027-02-15', notes: '' });
      await loadOverview(selectedEventId);
      notify('Đã thêm lịch nhắc đáp lễ.');
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  const handleToggleThankYou = async (ty) => {
    await apiRequest(`/api/events/${selectedEventId}/thank-you/${ty.id}`, {
      method: 'PUT',
      body: JSON.stringify({ status: ty.status === 'pending' ? 'completed' : 'pending' }),
    });
    await loadOverview(selectedEventId);
  };

  const handleExportFullBackup = () => {
    if (!overview) return;
    exportToExcel(
      [
        {
          name: 'KhachMoi',
          rows: overview.guests.map((g, i) => ({
            STT: i + 1,
            'Tên khách': g.full_name,
            'Nhóm': g.guest_group,
            'SĐT': g.phone,
            'Số người': g.attendee_count,
            'RSVP': g.rsvp_status,
            'Ghi chú': g.notes,
          })),
        },
        {
          name: 'TienMung',
          rows: overview.gifts.map((g) => ({
            'Tên khách': g.guest_name,
            'Mối quan hệ': g.relationship,
            'Tiền mừng': g.amount,
            'Quà tặng': g.gift_item,
            'Ghi chú': g.notes,
          })),
        },
        {
          name: 'DapLe',
          rows: overview.thankYous.map((t) => ({
            'Người nhận': t.recipient_name,
            'Tiền/Quà': t.amount_or_gift,
            'Dịp': t.occasion,
            'Ngày nhắc': t.remind_date,
            'Trạng thái': t.status === 'completed' ? 'Đã đáp lễ' : 'Chưa đáp lễ',
          })),
        },
      ],
      `du-lieu-su-kien-${overview.event.slug}.xlsx`
    );
  };

  const handleDeleteEvent = async () => {
    if (!overview) return;
    if (!window.confirm(`Xác nhận xóa vĩnh viễn sự kiện "${overview.event.title}" và toàn bộ danh sách khách, tiền mừng liên quan?`)) {
      return;
    }
    await apiRequest(`/api/events/${overview.event.id}`, { method: 'DELETE' });
    setSelectedEventId(null);
    await loadEvents();
    notify('Đã xóa hoàn toàn dữ liệu sự kiện.');
  };

  if (!user) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center space-y-4">
        <p className="text-base text-[#5C645D]">Vui lòng đăng nhập để truy cập khu vực Quản lý sự kiện.</p>
        <Link to="/login" className="inline-block rounded-full bg-[#6F8273] px-6 py-3 text-sm font-medium text-white">
          Đăng nhập ngay
        </Link>
      </div>
    );
  }

  const filteredGuests = (overview?.guests || []).filter((g) =>
    g.full_name.toLowerCase().includes(guestSearch.toLowerCase()) ||
    g.guest_group.toLowerCase().includes(guestSearch.toLowerCase())
  );

  const filteredGifts = (overview?.gifts || []).filter((g) => {
    const matchText = g.guest_name.toLowerCase().includes(giftSearch.toLowerCase());
    const matchGroup = giftFilter === 'Tất cả' || g.relationship === giftFilter;
    return matchText && matchGroup;
  });

  const liveExpectedTables = overview
    ? Math.ceil(overview.stats.confirmedHeadcount / Math.max(1, tableConfig.max_per_table))
    : 0;
  const liveSuggestedTables = liveExpectedTables + Number(tableConfig.reserve_tables || 0);
  const potentialExtraHeadcount = overview ? overview.stats.unconfirmedHeadcount : 0;
  const potentialMaxTables = overview
    ? Math.ceil((overview.stats.confirmedHeadcount + potentialExtraHeadcount) / Math.max(1, tableConfig.max_per_table))
    : 0;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      {/* Header sự kiện */}
      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-[#E6DFD3] bg-white p-6 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#6F8273]">
              All-in-One Event Portal
            </span>
            {overview?.event?.is_demo ? (
              <span className="rounded-full bg-[#F5E4E2] px-2.5 py-0.5 text-[11px] font-medium text-[#8C5250]">
                Dữ liệu mẫu thuyết trình
              </span>
            ) : overview?.event ? (
              <span className="rounded-full bg-[#E6EDE7] px-2.5 py-0.5 text-[11px] font-medium text-[#4F6153]">
                Dữ liệu thực tế
              </span>
            ) : null}
          </div>
          <h1 className="font-serif-display text-3xl font-semibold text-[#2D332E]">
            {overview?.event?.title || 'Chưa có sự kiện nào'}
          </h1>
          {overview?.event && (
            <p className="text-xs text-[#656E66]">
              {formatDateVN(overview.event.event_date)} • {overview.event.event_time} • {overview.event.venue_name}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {events.length > 0 && (
            <select
              value={selectedEventId || ''}
              onChange={(e) => setSelectedEventId(Number(e.target.value))}
              className="rounded-full border border-[#E2DDD3] bg-[#FBF9F5] px-4 py-2 text-xs font-medium"
            >
              {events.map((ev) => (
                <option key={ev.id} value={ev.id}>
                  {ev.title} {ev.is_demo ? '(Mẫu)' : ''}
                </option>
              ))}
            </select>
          )}
          {overview?.event && (
            <Link
              to={`/invite/${overview.event.slug}`}
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#6F8273] px-4 py-2 text-xs font-medium text-[#4F6153] hover:bg-[#E6EDE7]"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Xem thiệp công khai
            </Link>
          )}
          <button
            type="button"
            onClick={() => setShowNewEvent(true)}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#6F8273] px-4 py-2 text-xs font-medium text-white hover:bg-[#4F6153]"
          >
            <Plus className="h-3.5 w-3.5" />
            Tạo sự kiện mới
          </button>
        </div>
      </div>

      {statusMsg && (
        <div className="rounded-2xl bg-[#E6EDE7] px-4 py-3 text-sm font-medium text-[#3D5242]">
          {statusMsg}
        </div>
      )}
      {errorMsg && (
        <div className="rounded-2xl bg-[#F5E4E2] px-4 py-3 text-sm font-medium text-[#7B4543]">
          {errorMsg}
        </div>
      )}

      {loading ? (
        <div className="py-12 text-center text-sm text-[#656E66]">Đang tải dữ liệu sự kiện...</div>
      ) : !overview ? (
        <div className="rounded-3xl border border-dashed border-[#D6CFC2] bg-white p-12 text-center space-y-4">
          <p className="text-sm text-[#656E66]">Tài khoản của bạn chưa có sự kiện nào. Hãy tạo sự kiện đầu tiên để quản lý khách mời và tiền mừng.</p>
          <button
            type="button"
            onClick={() => setShowNewEvent(true)}
            className="rounded-full bg-[#6F8273] px-6 py-3 text-sm font-medium text-white"
          >
            + Tạo sự kiện đầu tiên
          </button>
        </div>
      ) : (
        <>
          {/* Tabs 3 giai đoạn + Bảo mật */}
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'pre', label: '1. Trước tiệc (Pre-Event)', icon: Users },
              { id: 'check', label: '2. Sát ngày tiệc (Pre-Check)', icon: BellRing },
              { id: 'post', label: '3. Sau tiệc (Sổ tay & Đáp lễ)', icon: BookOpen },
              { id: 'security', label: '4. Bảo mật & Xuất/Xóa dữ liệu', icon: Shield },
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs sm:text-sm font-medium transition ${
                    activeTab === tab.id
                      ? 'bg-[#2D332E] text-white'
                      : 'border border-[#E2DDD3] bg-white text-[#4C544D] hover:bg-[#F3EDE3]'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* TAB 1: PRE-EVENT */}
          {activeTab === 'pre' && (
            <div className="space-y-6">
              <div className="grid gap-6 lg:grid-cols-12">
                <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {[
                    { label: 'Tổng khách mời', val: overview.stats.totalGuests, sub: 'Thiệp đã tạo' },
                    { label: 'Đã xác nhận', val: overview.stats.attendingCount, sub: 'Khách tham dự', color: 'text-[#4F6153]' },
                    { label: 'Không tham dự', val: overview.stats.declinedCount, sub: 'Đã báo vắng', color: 'text-[#9C6564]' },
                    { label: 'Chưa phản hồi', val: overview.stats.pendingCount, sub: 'Cần nhắc lịch' },
                    { label: 'Số người dự kiến', val: overview.stats.confirmedHeadcount, sub: 'Đã cộng người đi cùng', color: 'text-[#4F6153]' },
                    { label: 'Tỷ lệ phản hồi', val: `${overview.stats.responseRate}%`, sub: 'Trên tổng danh sách' },
                  ].map((s) => (
                    <div key={s.label} className="rounded-2xl border border-[#E6DFD3] bg-white p-4">
                      <p className="text-xs text-[#656E66]">{s.label}</p>
                      <p className={`mt-1 font-serif-display text-3xl font-semibold ${s.color || 'text-[#2D332E]'}`}>
                        {s.val}
                      </p>
                      <p className="text-[11px] text-[#808881]">{s.sub}</p>
                    </div>
                  ))}
                </div>

                <div className="lg:col-span-4 rounded-3xl border border-[#E6DFD3] bg-white p-5 flex flex-col items-center justify-center">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#4F6153] mb-3">
                    Biểu đồ phản hồi RSVP
                  </p>
                  <div className="h-44 w-44">
                    <Doughnut
                      data={{
                        labels: ['Tham dự', 'Không tham dự', 'Chưa phản hồi'],
                        datasets: [
                          {
                            data: [
                              overview.stats.attendingCount,
                              overview.stats.declinedCount,
                              overview.stats.pendingCount,
                            ],
                            backgroundColor: ['#6F8273', '#C78A88', '#E5DED0'],
                            borderWidth: 0,
                          },
                        ],
                      }}
                      options={{
                        plugins: { legend: { position: 'bottom', labels: { boxWidth: 10, font: { size: 11 } } } },
                        maintainAspectRatio: false,
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* Thêm khách & Import/Export Excel */}
              <div className="rounded-3xl border border-[#E6DFD3] bg-white p-5 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="font-serif-display text-2xl font-semibold">Quản lý danh sách khách mời</h2>
                  <div className="flex flex-wrap gap-2">
                    <label className="cursor-pointer inline-flex items-center gap-1.5 rounded-full bg-[#E6EDE7] px-4 py-2 text-xs font-medium text-[#4F6153] hover:bg-[#6F8273] hover:text-white transition">
                      <Upload className="h-3.5 w-3.5" />
                      Nhập từ Excel
                      <input type="file" accept=".xlsx,.xls,.csv" onChange={handleImportGuestsExcel} className="hidden" />
                    </label>
                    <button
                      type="button"
                      onClick={downloadGuestTemplateExcel}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#E2DDD3] px-4 py-2 text-xs font-medium text-[#4C544D]"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Tải file mẫu
                    </button>
                    <button
                      type="button"
                      onClick={handleExportGuestsExcel}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#2D332E] px-4 py-2 text-xs font-medium text-white"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Xuất Excel
                    </button>
                  </div>
                </div>

                <form onSubmit={handleAddGuest} className="grid gap-2.5 sm:grid-cols-6">
                  <input
                    type="text"
                    required
                    placeholder="Tên khách mời *"
                    value={guestForm.full_name}
                    onChange={(e) => setGuestForm({ ...guestForm, full_name: e.target.value })}
                    className="sm:col-span-2 rounded-xl border border-[#E2DDD3] px-3 py-2 text-sm"
                  />
                  <select
                    value={guestForm.guest_group}
                    onChange={(e) => setGuestForm({ ...guestForm, guest_group: e.target.value })}
                    className="rounded-xl border border-[#E2DDD3] px-3 py-2 text-sm"
                  >
                    <option>Nhà gái</option>
                    <option>Nhà trai</option>
                    <option>Bạn bè</option>
                    <option>Đồng nghiệp</option>
                    <option>VIP</option>
                    <option>Khác</option>
                  </select>
                  <input
                    type="tel"
                    placeholder="Số điện thoại"
                    value={guestForm.phone}
                    onChange={(e) => setGuestForm({ ...guestForm, phone: e.target.value })}
                    className="rounded-xl border border-[#E2DDD3] px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Ghi chú"
                    value={guestForm.notes}
                    onChange={(e) => setGuestForm({ ...guestForm, notes: e.target.value })}
                    className="rounded-xl border border-[#E2DDD3] px-3 py-2 text-sm"
                  />
                  <button
                    type="submit"
                    className="rounded-xl bg-[#6F8273] px-4 py-2 text-sm font-medium text-white hover:bg-[#4F6153]"
                  >
                    + Thêm khách
                  </button>
                </form>

                <div className="relative max-w-sm">
                  <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#656E66]" />
                  <input
                    type="text"
                    placeholder="Tìm khách theo tên hoặc nhóm..."
                    value={guestSearch}
                    onChange={(e) => setGuestSearch(e.target.value)}
                    className="w-full rounded-full border border-[#E2DDD3] bg-[#FBF9F5] py-2 pl-10 pr-4 text-xs"
                  />
                </div>

                {/* Bảng 7 cột chuẩn Part D.1 */}
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs sm:text-sm">
                    <thead>
                      <tr className="border-b border-[#E6DFD3] text-[11px] uppercase tracking-wider text-[#656E66]">
                        <th className="py-3 px-2">STT</th>
                        <th className="py-3 px-2">Tên khách</th>
                        <th className="py-3 px-2">Nhóm khách</th>
                        <th className="py-3 px-2">Số điện thoại</th>
                        <th className="py-3 px-2">Số người</th>
                        <th className="py-3 px-2">Trạng thái RSVP</th>
                        <th className="py-3 px-2">Ghi chú</th>
                        <th className="py-3 px-2 text-right">Thiệp riêng</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F1ECE2]">
                      {filteredGuests.map((g, idx) => {
                        const inviteLink = `${window.location.origin}/invite/${overview.event.slug}/${g.token}`;
                        return (
                          <tr key={g.id} className="hover:bg-[#FBF9F5]">
                            <td className="py-3 px-2 text-[#656E66]">{idx + 1}</td>
                            <td className="py-3 px-2 font-medium text-[#2D332E]">{g.full_name}</td>
                            <td className="py-3 px-2">
                              <span className="rounded-full bg-[#F3EDE3] px-2.5 py-0.5 text-xs">{g.guest_group}</span>
                            </td>
                            <td className="py-3 px-2 text-[#5C645D]">{g.phone || '—'}</td>
                            <td className="py-3 px-2 font-medium">{g.attendee_count}</td>
                            <td className="py-3 px-2">
                              <select
                                value={g.rsvp_status}
                                onChange={(e) => handleUpdateGuestStatus(g, e.target.value)}
                                className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                                  g.rsvp_status === 'attending'
                                    ? 'bg-[#E6EDE7] text-[#3D5242]'
                                    : g.rsvp_status === 'declined'
                                    ? 'bg-[#F5E4E2] text-[#8C5250]'
                                    : 'bg-[#F3EDE3] text-[#656E66]'
                                }`}
                              >
                                <option value="pending">Chưa phản hồi</option>
                                <option value="attending">Tham dự</option>
                                <option value="declined">Không tham dự</option>
                              </select>
                            </td>
                            <td className="py-3 px-2 text-xs text-[#656E66] max-w-[180px] truncate">{g.notes || g.wish_message || '—'}</td>
                            <td className="py-3 px-2">
                              <div className="flex items-center justify-end gap-1.5">
                                <button
                                  type="button"
                                  title="Chép link thiệp cá nhân hóa"
                                  onClick={async () => {
                                    await navigator.clipboard.writeText(inviteLink);
                                    setCopiedToken(g.token);
                                    setTimeout(() => setCopiedToken(''), 1800);
                                  }}
                                  className="rounded-lg border border-[#E2DDD3] p-1.5 text-[#4F6153] hover:bg-[#E6EDE7]"
                                >
                                  {copiedToken === g.token ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                                </button>
                                <a
                                  href={getZaloShareUrl(inviteLink, `Kính mời ${g.full_name}`)}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  title="Gửi qua Zalo"
                                  className="rounded-lg bg-[#E6EDE7] p-1.5 text-[#4F6153]"
                                >
                                  <MessageCircle className="h-3.5 w-3.5" />
                                </a>
                                <Link
                                  to={`/invite/${overview.event.slug}/${g.token}`}
                                  target="_blank"
                                  title="Mở thiệp khách này"
                                  className="rounded-lg border border-[#E2DDD3] p-1.5 text-[#2D332E]"
                                >
                                  <ExternalLink className="h-3.5 w-3.5" />
                                </Link>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteGuest(g.id)}
                                  title="Xóa khách"
                                  className="rounded-lg p-1.5 text-[#9C6564] hover:bg-[#F5E4E2]"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: PRE-CHECK */}
          {activeTab === 'check' && (
            <div className="grid gap-6 lg:grid-cols-12">
              {/* Quản lý số bàn */}
              <div className="lg:col-span-5 rounded-3xl border border-[#E6DFD3] bg-white p-6 space-y-5">
                <div className="flex items-center gap-2 text-[#4F6153]">
                  <Table2 className="h-5 w-5" />
                  <h2 className="font-serif-display text-2xl font-semibold text-[#2D332E]">
                    Quản lý & Chốt số bàn tiệc
                  </h2>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-2xl bg-[#E6EDE7]/70 p-4">
                    <p className="text-xs text-[#4F6153]">Khách đã xác nhận</p>
                    <p className="font-serif-display text-3xl font-semibold text-[#2D332E]">
                      {overview.stats.confirmedHeadcount} người
                    </p>
                  </div>
                  <div className="rounded-2xl bg-[#F3EDE3] p-4">
                    <p className="text-xs text-[#656E66]">Chưa xác nhận / Phát sinh</p>
                    <p className="font-serif-display text-3xl font-semibold text-[#9C6564]">
                      {potentialExtraHeadcount} người
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-[#4C544D] mb-1">Số người tối đa / bàn</label>
                    <input
                      type="number"
                      min={4}
                      max={20}
                      value={tableConfig.max_per_table}
                      onChange={(e) => setTableConfig({ ...tableConfig, max_per_table: Number(e.target.value) })}
                      className="w-full rounded-xl border border-[#E2DDD3] px-3 py-2 text-sm font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#4C544D] mb-1">Số bàn dự phòng</label>
                    <input
                      type="number"
                      min={0}
                      max={20}
                      value={tableConfig.reserve_tables}
                      onChange={(e) => setTableConfig({ ...tableConfig, reserve_tables: Number(e.target.value) })}
                      className="w-full rounded-xl border border-[#E2DDD3] px-3 py-2 text-sm font-semibold"
                    />
                  </div>
                </div>

                <div className="rounded-2xl border border-[#6F8273]/30 bg-[#FBF9F5] p-4 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-[#5C645D]">Số bàn dự kiến (đã xác nhận):</span>
                    <strong>{liveExpectedTables} bàn</strong>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-[#5C645D]">Số bàn dự phòng:</span>
                    <strong>{tableConfig.reserve_tables} bàn</strong>
                  </div>
                  <div className="border-t border-[#E6DFD3] pt-2 flex justify-between text-base font-semibold text-[#4F6153]">
                    <span>Tổng số bàn đề xuất chốt:</span>
                    <span>{liveSuggestedTables} bàn</span>
                  </div>
                </div>

                {potentialExtraHeadcount > 0 && (
                  <div className="flex items-start gap-2.5 rounded-2xl bg-[#F5E4E2] p-4 text-xs text-[#7B4543]">
                    <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                    <p>
                      Cảnh báo biến động: Hiện còn <strong>{potentialExtraHeadcount}</strong> khách chưa phản hồi. Nếu tất cả đều tham dự, tổng số bàn chính có thể tăng lên <strong>{potentialMaxTables} bàn</strong>.
                    </p>
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleSaveTableConfig}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#6F8273] py-2.5 text-sm font-medium text-white hover:bg-[#4F6153]"
                >
                  <Save className="h-4 w-4" />
                  Lưu cấu hình bàn tiệc
                </button>
              </div>

              {/* Nhắc lịch tự động */}
              <div className="lg:col-span-7 rounded-3xl border border-[#E6DFD3] bg-white p-6 space-y-5">
                <div>
                  <h2 className="font-serif-display text-2xl font-semibold text-[#2D332E]">
                    Nhắc lịch tự động trước tiệc (2 ngày / 1 ngày)
                  </h2>
                  <div className="mt-2 flex items-start gap-2 rounded-2xl border border-[#C78A88]/40 bg-[#FDF8F7] px-4 py-3 text-xs text-[#7B4543]">
                    <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                    <span>
                      <strong>Trạng thái tích hợp:</strong> Các kênh Zalo ZNS và SMS hiện đang ở <strong>giao diện Demo (chưa kết nối API nhà mạng/Zalo OA thật)</strong>. Hệ thống không giả lập tin nhắn đã gửi thành công; chủ tiệc lưu mẫu nội dung để gửi thủ công hoặc sẵn sàng kích hoạt khi cấp khóa API.
                    </span>
                  </div>
                </div>

                <form onSubmit={handleCreateReminder} className="space-y-3 rounded-2xl bg-[#FBF9F5] p-4 border border-[#E7E1D7]">
                  <div className="grid gap-3 sm:grid-cols-3">
                    <select
                      value={remForm.days_before}
                      onChange={(e) => setRemForm({ ...remForm, days_before: Number(e.target.value) })}
                      className="rounded-xl border border-[#E2DDD3] bg-white px-3 py-2 text-xs font-medium"
                    >
                      <option value={2}>Nhắc trước 2 ngày</option>
                      <option value={1}>Nhắc trước 1 ngày</option>
                    </select>
                    <select
                      value={remForm.channel}
                      onChange={(e) => setRemForm({ ...remForm, channel: e.target.value })}
                      className="rounded-xl border border-[#E2DDD3] bg-white px-3 py-2 text-xs font-medium"
                    >
                      <option value="Zalo ZNS">Zalo ZNS (Chưa tích hợp API)</option>
                      <option value="SMS">SMS (Chưa tích hợp API)</option>
                      <option value="Email">Email (Chưa tích hợp SMTP)</option>
                    </select>
                    <select
                      value={remForm.guest_id}
                      onChange={(e) => setRemForm({ ...remForm, guest_id: e.target.value })}
                      className="rounded-xl border border-[#E2DDD3] bg-white px-3 py-2 text-xs"
                    >
                      <option value="">Nhóm khách chưa phản hồi</option>
                      {overview.guests.map((g) => (
                        <option key={g.id} value={g.id}>{g.full_name}</option>
                      ))}
                    </select>
                  </div>

                  <textarea
                    rows={3}
                    value={remForm.message_content}
                    onChange={(e) => setRemForm({ ...remForm, message_content: e.target.value })}
                    className="w-full rounded-xl border border-[#E2DDD3] bg-white px-3 py-2 text-xs"
                  />

                  <button
                    type="submit"
                    className="rounded-full bg-[#2D332E] px-5 py-2 text-xs font-medium text-white hover:bg-[#4F6153]"
                  >
                    Lưu bản nháp nhắc lịch
                  </button>
                </form>

                <div className="space-y-2.5">
                  {overview.reminders.map((r) => (
                    <div key={r.id} className="rounded-2xl border border-[#E6DFD3] p-4 text-xs space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-semibold text-[#2D332E]">
                          {r.guest_name} • Trước {r.days_before} ngày • {r.channel}
                        </span>
                        <span className="rounded-full bg-[#F5E4E2] px-2.5 py-0.5 text-[11px] font-medium text-[#8C5250]">
                          {r.integration_status}
                        </span>
                      </div>
                      <p className="text-[#525A53]">{r.message_content}</p>
                      <div className="flex flex-wrap gap-4 text-[11px] text-[#656E66] pt-1">
                        <span>Trạng thái: <strong>{r.delivery_status}</strong></span>
                        <span>Thời gian gửi: {r.sent_at || 'Chưa gửi thật'}</span>
                        <span>Phản hồi: {r.guest_reply}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: POST-EVENT */}
          {activeTab === 'post' && (
            <div className="space-y-8">
              <div className="flex items-center gap-2 rounded-2xl bg-[#E6EDE7] px-4 py-3 text-xs text-[#3D5242]">
                <Shield className="h-4 w-4 shrink-0" />
                <span>Khu vực riêng tư: Chỉ tài khoản chủ tiệc sở hữu sự kiện mới có quyền xem và chỉnh sửa Sổ tay tiền mừng & Lịch đáp lễ.</span>
              </div>

              {/* Sổ tay tiền mừng và quà tặng */}
              <div className="rounded-3xl border border-[#E6DFD3] bg-white p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-serif-display text-2xl font-semibold text-[#2D332E]">
                      Sổ tay tiền mừng & Quà tặng
                    </h2>
                    <p className="text-sm font-semibold text-[#4F6153]">
                      Tổng tiền mừng ghi nhận: {formatVND(overview.stats.totalGiftAmount)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleExportGiftsExcel}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#2D332E] px-4 py-2 text-xs font-medium text-white"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Xuất Excel tiền mừng
                  </button>
                </div>

                <form onSubmit={handleSaveGift} className="grid gap-2.5 sm:grid-cols-6">
                  <input
                    type="text"
                    required
                    placeholder="Tên khách *"
                    value={giftForm.guest_name}
                    onChange={(e) => setGiftForm({ ...giftForm, guest_name: e.target.value })}
                    className="rounded-xl border border-[#E2DDD3] px-3 py-2 text-sm"
                  />
                  <select
                    value={giftForm.relationship}
                    onChange={(e) => setGiftForm({ ...giftForm, relationship: e.target.value })}
                    className="rounded-xl border border-[#E2DDD3] px-3 py-2 text-sm"
                  >
                    <option>Nhà gái</option>
                    <option>Nhà trai</option>
                    <option>Bạn bè</option>
                    <option>Đồng nghiệp</option>
                    <option>VIP</option>
                  </select>
                  <input
                    type="number"
                    min={0}
                    placeholder="Tiền mừng (VNĐ)"
                    value={giftForm.amount}
                    onChange={(e) => setGiftForm({ ...giftForm, amount: e.target.value })}
                    className="rounded-xl border border-[#E2DDD3] px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Quà tặng (nếu có)"
                    value={giftForm.gift_item}
                    onChange={(e) => setGiftForm({ ...giftForm, gift_item: e.target.value })}
                    className="rounded-xl border border-[#E2DDD3] px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Ghi chú"
                    value={giftForm.notes}
                    onChange={(e) => setGiftForm({ ...giftForm, notes: e.target.value })}
                    className="rounded-xl border border-[#E2DDD3] px-3 py-2 text-sm"
                  />
                  <button
                    type="submit"
                    className="rounded-xl bg-[#6F8273] px-4 py-2 text-sm font-medium text-white hover:bg-[#4F6153]"
                  >
                    {editingGiftId ? 'Cập nhật' : '+ Lưu ghi nhận'}
                  </button>
                </form>

                <div className="flex flex-wrap gap-3">
                  <input
                    type="text"
                    placeholder="Tìm tên khách..."
                    value={giftSearch}
                    onChange={(e) => setGiftSearch(e.target.value)}
                    className="rounded-full border border-[#E2DDD3] bg-[#FBF9F5] px-4 py-2 text-xs"
                  />
                  <select
                    value={giftFilter}
                    onChange={(e) => setGiftFilter(e.target.value)}
                    className="rounded-full border border-[#E2DDD3] bg-[#FBF9F5] px-4 py-2 text-xs"
                  >
                    <option>Tất cả</option>
                    <option>Nhà gái</option>
                    <option>Nhà trai</option>
                    <option>Bạn bè</option>
                    <option>Đồng nghiệp</option>
                    <option>VIP</option>
                  </select>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs sm:text-sm">
                    <thead>
                      <tr className="border-b border-[#E6DFD3] text-[11px] uppercase tracking-wider text-[#656E66]">
                        <th className="py-2.5 px-2">Tên khách</th>
                        <th className="py-2.5 px-2">Mối quan hệ</th>
                        <th className="py-2.5 px-2">Tiền mừng</th>
                        <th className="py-2.5 px-2">Quà tặng</th>
                        <th className="py-2.5 px-2">Ghi chú</th>
                        <th className="py-2.5 px-2 text-right">Thao tác</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F1ECE2]">
                      {filteredGifts.map((gf) => (
                        <tr key={gf.id}>
                          <td className="py-2.5 px-2 font-medium">{gf.guest_name}</td>
                          <td className="py-2.5 px-2">{gf.relationship}</td>
                          <td className="py-2.5 px-2 font-semibold text-[#4F6153]">{formatVND(gf.amount)}</td>
                          <td className="py-2.5 px-2">{gf.gift_item || '—'}</td>
                          <td className="py-2.5 px-2 text-xs text-[#656E66]">{gf.notes || '—'}</td>
                          <td className="py-2.5 px-2 text-right space-x-1">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingGiftId(gf.id);
                                setGiftForm({
                                  guest_name: gf.guest_name,
                                  relationship: gf.relationship,
                                  amount: String(gf.amount),
                                  gift_item: gf.gift_item,
                                  notes: gf.notes,
                                });
                              }}
                              className="rounded-lg p-1.5 text-[#4F6153] hover:bg-[#E6EDE7]"
                            >
                              <Edit3 className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteGift(gf.id)}
                              className="rounded-lg p-1.5 text-[#9C6564] hover:bg-[#F5E4E2]"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Quản lý đáp lễ */}
              <div className="rounded-3xl border border-[#E6DFD3] bg-white p-6 space-y-5">
                <h2 className="font-serif-display text-2xl font-semibold text-[#2D332E]">
                  Quản lý đáp lễ & Nhắc lịch tương lai
                </h2>

                <form onSubmit={handleAddThankYou} className="grid gap-2.5 sm:grid-cols-6">
                  <input
                    type="text"
                    required
                    placeholder="Người cần đáp lễ *"
                    value={tyForm.recipient_name}
                    onChange={(e) => setTyForm({ ...tyForm, recipient_name: e.target.value })}
                    className="rounded-xl border border-[#E2DDD3] px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Số tiền / Quà đã nhận"
                    value={tyForm.amount_or_gift}
                    onChange={(e) => setTyForm({ ...tyForm, amount_or_gift: e.target.value })}
                    className="rounded-xl border border-[#E2DDD3] px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Dịp cần đáp lễ *"
                    value={tyForm.occasion}
                    onChange={(e) => setTyForm({ ...tyForm, occasion: e.target.value })}
                    className="sm:col-span-2 rounded-xl border border-[#E2DDD3] px-3 py-2 text-sm"
                  />
                  <input
                    type="date"
                    required
                    value={tyForm.remind_date}
                    onChange={(e) => setTyForm({ ...tyForm, remind_date: e.target.value })}
                    className="rounded-xl border border-[#E2DDD3] px-3 py-2 text-sm"
                  />
                  <button
                    type="submit"
                    className="rounded-xl bg-[#2D332E] px-4 py-2 text-sm font-medium text-white hover:bg-[#4F6153]"
                  >
                    + Đặt nhắc lễ
                  </button>
                </form>

                <div className="grid gap-3 sm:grid-cols-2">
                  {overview.thankYous.map((ty) => (
                    <div key={ty.id} className="flex items-start justify-between gap-3 rounded-2xl border border-[#E6DFD3] bg-[#FBF9F5] p-4">
                      <div className="space-y-1 text-xs">
                        <p className="text-sm font-semibold text-[#2D332E]">{ty.recipient_name}</p>
                        <p className="text-[#4F6153]">Đã mừng: {ty.amount_or_gift || 'Quà tặng'}</p>
                        <p className="text-[#5C645D]">Dịp dự kiến: {ty.occasion}</p>
                        <p className="text-[#656E66]">Ngày nhắc: <strong>{formatDateVN(ty.remind_date)}</strong></p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleToggleThankYou(ty)}
                        className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-medium ${
                          ty.status === 'completed'
                            ? 'bg-[#E6EDE7] text-[#3D5242]'
                            : 'bg-[#F5E4E2] text-[#8C5250]'
                        }`}
                      >
                        {ty.status === 'completed' ? 'Đã đáp lễ' : 'Chưa đáp lễ'}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: BẢO MẬT & XÓA DỮ LIỆU */}
          {activeTab === 'security' && (
            <div className="rounded-3xl border border-[#E6DFD3] bg-white p-6 sm:p-8 space-y-6">
              <h2 className="font-serif-display text-2xl font-semibold text-[#2D332E]">
                Quyền riêng tư, Sao lưu & Xóa dữ liệu
              </h2>
              <div className="grid gap-5 sm:grid-cols-2">
                <div className="rounded-2xl bg-[#FBF9F5] border border-[#E6DFD3] p-5 space-y-3">
                  <h3 className="font-semibold text-[#2D332E]">Sao lưu toàn bộ dữ liệu Excel</h3>
                  <p className="text-xs text-[#5C645D]">
                    Xuất file Excel gồm đầy đủ 3 trang: Danh sách khách mời, Sổ tay tiền mừng và Lịch nhắc đáp lễ.
                  </p>
                  <button
                    type="button"
                    onClick={handleExportFullBackup}
                    className="inline-flex items-center gap-2 rounded-full bg-[#6F8273] px-5 py-2.5 text-xs font-medium text-white"
                  >
                    <Download className="h-4 w-4" />
                    Tải bản sao lưu Excel (.xlsx)
                  </button>
                </div>

                <div className="rounded-2xl bg-[#FDF8F7] border border-[#EED6D3] p-5 space-y-3">
                  <h3 className="font-semibold text-[#7B4543]">Xóa vĩnh viễn dữ liệu sự kiện</h3>
                  <p className="text-xs text-[#7B4543]">
                    Theo chính sách bảo mật dữ liệu YÊN, bạn có thể xóa toàn bộ sự kiện, danh sách khách và sổ tay tiền mừng khỏi máy chủ bất cứ lúc nào.
                  </p>
                  <button
                    type="button"
                    onClick={handleDeleteEvent}
                    className="inline-flex items-center gap-2 rounded-full bg-[#9C6564] px-5 py-2.5 text-xs font-medium text-white hover:bg-[#7B4543]"
                  >
                    <Trash2 className="h-4 w-4" />
                    Xóa sự kiện này khỏi hệ thống
                  </button>
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {/* Modal tạo sự kiện mới */}
      {showNewEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-xs">
          <form
            onSubmit={handleCreateEvent}
            className="w-full max-w-lg rounded-3xl border border-[#E2DDD3] bg-[#FBF9F5] p-6 sm:p-8 space-y-4 shadow-xl"
          >
            <h3 className="font-serif-display text-2xl font-semibold text-[#2D332E]">Tạo sự kiện mới (Dữ liệu thực tế)</h3>
            <input
              type="text"
              required
              placeholder="Tên sự kiện (VD: Lễ Cưới Lan Anh & Đức Minh) *"
              value={newEvent.title}
              onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })}
              className="w-full rounded-xl border border-[#E2DDD3] bg-white px-3.5 py-2.5 text-sm"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                placeholder="Tên cô dâu / Chủ tiệc"
                value={newEvent.bride_name}
                onChange={(e) => setNewEvent({ ...newEvent, bride_name: e.target.value })}
                className="rounded-xl border border-[#E2DDD3] bg-white px-3.5 py-2.5 text-sm"
              />
              <input
                type="text"
                placeholder="Tên chú rể (nếu có)"
                value={newEvent.groom_name}
                onChange={(e) => setNewEvent({ ...newEvent, groom_name: e.target.value })}
                className="rounded-xl border border-[#E2DDD3] bg-white px-3.5 py-2.5 text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <input
                type="date"
                required
                value={newEvent.event_date}
                onChange={(e) => setNewEvent({ ...newEvent, event_date: e.target.value })}
                className="rounded-xl border border-[#E2DDD3] bg-white px-3.5 py-2.5 text-sm"
              />
              <input
                type="time"
                required
                value={newEvent.event_time}
                onChange={(e) => setNewEvent({ ...newEvent, event_time: e.target.value })}
                className="rounded-xl border border-[#E2DDD3] bg-white px-3.5 py-2.5 text-sm"
              />
            </div>
            <input
              type="text"
              required
              placeholder="Tên địa điểm tổ chức *"
              value={newEvent.venue_name}
              onChange={(e) => setNewEvent({ ...newEvent, venue_name: e.target.value })}
              className="w-full rounded-xl border border-[#E2DDD3] bg-white px-3.5 py-2.5 text-sm"
            />
            <input
              type="text"
              placeholder="Địa chỉ chi tiết"
              value={newEvent.venue_address}
              onChange={(e) => setNewEvent({ ...newEvent, venue_address: e.target.value })}
              className="w-full rounded-xl border border-[#E2DDD3] bg-white px-3.5 py-2.5 text-sm"
            />
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowNewEvent(false)}
                className="rounded-full border border-[#E2DDD3] px-5 py-2 text-xs font-medium"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="rounded-full bg-[#6F8273] px-6 py-2 text-xs font-medium text-white"
              >
                Khởi tạo sự kiện
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
