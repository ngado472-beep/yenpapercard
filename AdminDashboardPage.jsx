import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  TrendingUp, Download, Building2, Package, Lock, Save, Plus, CheckCircle2
} from 'lucide-react';
import {
  Chart as ChartJS,
  ArcElement,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
} from 'chart.js';
import { Doughnut, Bar, Line } from 'react-chartjs-2';
import { apiRequest } from '../utils/api';
import { formatVND } from '../utils/format';
import { exportToExcel } from '../utils/excel';

ChartJS.register(
  ArcElement,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Tooltip,
  Legend
);

export default function AdminDashboardPage({ user }) {
  const [finance, setFinance] = useState(null);
  const [orders, setOrders] = useState([]);
  const [partners, setPartners] = useState([]);
  const [tab, setTab] = useState('finance'); // finance | orders | partners
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  // Editable states
  const [editProducts, setEditProducts] = useState([]);
  const [editFixedCosts, setEditFixedCosts] = useState([]);
  const [editCapital, setEditCapital] = useState([]);
  const [newPartner, setNewPartner] = useState({
    partner_name: '',
    partner_type: 'Wedding Planner',
    contact_phone: '',
    referral_code: '',
    agreement_note: 'Chia sẻ doanh thu theo thỏa thuận hợp tác riêng (chưa cố định %)',
  });

  const loadAll = async () => {
    setLoading(true);
    try {
      const [finRes, ordRes, partRes] = await Promise.all([
        apiRequest('/api/admin/finance'),
        apiRequest('/api/admin/orders'),
        apiRequest('/api/admin/partners'),
      ]);
      setFinance(finRes);
      setEditProducts(finRes.products || []);
      setEditFixedCosts(finRes.fixedCosts || []);
      setEditCapital(finRes.capitalAllocation || []);
      setOrders(ordRes.orders || []);
      setPartners(partRes.partners || []);
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.role === 'admin') {
      loadAll();
    } else {
      setLoading(false);
    }
  }, [user]);

  const showNotice = (msg) => {
    setNotice(msg);
    setTimeout(() => setNotice(''), 3000);
  };

  if (!user || user.role !== 'admin') {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center space-y-4">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#F5E4E2] text-[#8C5250]">
          <Lock className="h-6 w-6" />
        </div>
        <h1 className="font-serif-display text-3xl font-semibold text-[#2D332E]">
          Khu vực Dữ liệu Kinh doanh Riêng tư
        </h1>
        <p className="text-sm text-[#5C645D]">
          Chỉ tài khoản Quản trị viên (Admin) được cấp quyền mới có thể truy cập Dashboard tài chính và đối tác B2B.
        </p>
        <Link to="/login" className="inline-block rounded-full bg-[#2D332E] px-6 py-3 text-sm font-medium text-white">
          Đăng nhập bằng tài khoản Quản trị
        </Link>
      </div>
    );
  }

  if (loading || !finance) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16 text-center text-sm text-[#656E66]">
        {error || 'Đang tải dữ liệu tài chính nội bộ...'}
      </div>
    );
  }

  const { overview } = finance;

  const saveProduct = async (p) => {
    const res = await apiRequest(`/api/admin/finance/products/${p.id}`, {
      method: 'PUT',
      body: JSON.stringify(p),
    });
    setFinance(res);
    setEditProducts(res.products);
    showNotice(`Đã cập nhật bảng giá: ${p.name}`);
  };

  const saveFixedCost = async (fc) => {
    const res = await apiRequest(`/api/admin/finance/fixed-costs/${fc.id}`, {
      method: 'PUT',
      body: JSON.stringify(fc),
    });
    setFinance(res);
    setEditFixedCosts(res.fixedCosts);
    showNotice(`Đã cập nhật chi phí: ${fc.category}`);
  };

  const saveCapital = async (cap) => {
    const res = await apiRequest(`/api/admin/finance/capital/${cap.id}`, {
      method: 'PUT',
      body: JSON.stringify(cap),
    });
    setFinance(res);
    setEditCapital(res.capitalAllocation);
    showNotice(`Đã cập nhật phân bổ vốn: ${cap.category}`);
  };

  const handleExportFinanceExcel = () => {
    exportToExcel(
      [
        {
          name: 'TongQuan',
          rows: [
            { 'Chỉ số': 'Vốn đầu tư đề xuất (VNĐ)', 'Giá trị': overview.proposed_capital },
            { 'Chỉ số': 'Chi phí cố định/tháng (VNĐ)', 'Giá trị': overview.monthly_fixed_cost },
            { 'Chỉ số': 'Chi phí cố định/năm (VNĐ)', 'Giá trị': overview.annual_fixed_cost },
            { 'Chỉ số': 'Điểm hòa vốn (đơn/tháng)', 'Giá trị': `${overview.break_even_min_orders} - ${overview.break_even_max_orders}` },
          ],
        },
        {
          name: 'BangGiaSanPham',
          rows: finance.products.map((p) => ({
            'Sản phẩm': p.name,
            'Giá bán (VNĐ)': p.selling_price,
            'Giá vốn (VNĐ)': p.cost_price,
            'Lãi gộp (VNĐ)': p.gross_profit,
          })),
        },
        {
          name: 'ChiPhiCoDinh',
          rows: finance.fixedCosts.map((c) => ({
            'Hạng mục': c.category,
            'Chi phí tháng (VNĐ)': c.monthly_amount,
            'Chi phí năm (VNĐ)': c.monthly_amount * 12,
            'Ghi chú': c.note,
          })),
        },
        {
          name: 'PhanBoVon',
          rows: finance.capitalAllocation.map((k) => ({
            'Hạng mục': k.category,
            'Tỷ lệ (%)': k.percentage,
            'Số tiền (VNĐ)': k.amount,
          })),
        },
        {
          name: 'DoiTacB2B',
          rows: partners.map((pt) => ({
            'Đối tác': pt.partner_name,
            'Loại hình': pt.partner_type,
            'Mã giới thiệu': pt.referral_code,
            'Số đơn': pt.orders_count,
            'Doanh thu ghi nhận (VNĐ)': pt.total_revenue,
            'Thỏa thuận': pt.agreement_note,
          })),
        },
      ],
      'bao-cao-tai-chinh-yen-paper-card.xlsx'
    );
  };

  const handleUpdateOrderStatus = async (orderId, nextStatus) => {
    await apiRequest(`/api/admin/orders/${orderId}`, {
      method: 'PUT',
      body: JSON.stringify({ status: nextStatus }),
    });
    await loadAll();
    showNotice('Đã cập nhật trạng thái đơn hàng.');
  };

  const handleAddPartner = async (e) => {
    e.preventDefault();
    try {
      await apiRequest('/api/admin/partners', {
        method: 'POST',
        body: JSON.stringify(newPartner),
      });
      setNewPartner({
        partner_name: '',
        partner_type: 'Wedding Planner',
        contact_phone: '',
        referral_code: '',
        agreement_note: 'Chia sẻ doanh thu theo thỏa thuận hợp tác riêng (chưa cố định %)',
      });
      await loadAll();
      showNotice('Đã thêm đối tác B2B mới.');
    } catch (err) {
      setError(err.message);
    }
  };

  // Tính dữ liệu biểu đồ Điểm hòa vốn (0..35 đơn, lãi gộp bình quân ~185.000 VNĐ/đơn -> hòa vốn tại ~23-24 đơn)
  const avgGrossProfit =
    finance.products.length > 0
      ? Math.round(
          finance.products.reduce((s, p) => s + Number(p.gross_profit), 0) / finance.products.length
        )
      : 185000;
  const orderSteps = [0, 5, 10, 15, 20, 22, 24, 25, 30, 35];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-[#E6DFD3] bg-white p-6 sm:flex-row sm:items-center">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#2D332E] px-3 py-1 text-[11px] font-medium text-white">
            <Lock className="h-3 w-3" />
            Trang Dữ liệu Kinh doanh Riêng tư
          </span>
          <h1 className="mt-2 font-serif-display text-3xl font-semibold text-[#2D332E]">
            Dashboard Tài chính & Quản trị YÊN Paper & Card
          </h1>
        </div>
        <button
          type="button"
          onClick={handleExportFinanceExcel}
          className="inline-flex items-center gap-2 rounded-full bg-[#6F8273] px-5 py-2.5 text-xs font-medium text-white hover:bg-[#4F6153] transition"
        >
          <Download className="h-4 w-4" />
          Xuất báo cáo Excel
        </button>
      </div>

      {notice && (
        <div className="flex items-center gap-2 rounded-2xl bg-[#E6EDE7] px-4 py-3 text-xs font-medium text-[#3D5242]">
          <CheckCircle2 className="h-4 w-4" />
          {notice}
        </div>
      )}

      {/* Tabs Admin */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'finance', label: 'Tài chính & 5 Biểu đồ', icon: TrendingUp },
          { id: 'orders', label: `Đơn thiết kế (${orders.length})`, icon: Package },
          { id: 'partners', label: `Đối tác B2B (${partners.length})`, icon: Building2 },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs sm:text-sm font-medium transition ${
                tab === t.id
                  ? 'bg-[#2D332E] text-white'
                  : 'border border-[#E2DDD3] bg-white text-[#4C544D]'
              }`}
            >
              <Icon className="h-4 w-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {tab === 'finance' && (
        <div className="space-y-8">
          {/* 1. TỔNG QUAN */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-3xl border border-[#E6DFD3] bg-white p-5">
              <p className="text-xs text-[#656E66]">Vốn đầu tư đề xuất</p>
              <p className="mt-1 font-serif-display text-3xl font-semibold text-[#4F6153]">
                {formatVND(overview.proposed_capital)}
              </p>
            </div>
            <div className="rounded-3xl border border-[#E6DFD3] bg-white p-5">
              <p className="text-xs text-[#656E66]">Chi phí cố định / tháng</p>
              <p className="mt-1 font-serif-display text-3xl font-semibold text-[#2D332E]">
                {formatVND(overview.monthly_fixed_cost)}
              </p>
            </div>
            <div className="rounded-3xl border border-[#E6DFD3] bg-white p-5">
              <p className="text-xs text-[#656E66]">Chi phí cố định / năm</p>
              <p className="mt-1 font-serif-display text-3xl font-semibold text-[#2D332E]">
                {formatVND(overview.annual_fixed_cost)}
              </p>
            </div>
            <div className="rounded-3xl border border-[#E6DFD3] bg-[#E6EDE7]/70 p-5">
              <p className="text-xs text-[#4F6153]">Điểm hòa vốn dự kiến</p>
              <p className="mt-1 font-serif-display text-3xl font-semibold text-[#3D5242]">
                {overview.break_even_min_orders}–{overview.break_even_max_orders} đơn/tháng
              </p>
            </div>
          </div>

          {/* 5 BIỂU ĐỒ (Part H.5) */}
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Biểu đồ 1: Doughnut phân bổ vốn */}
            <div className="rounded-3xl border border-[#E6DFD3] bg-white p-6 space-y-4">
              <h2 className="font-serif-display text-2xl font-semibold">1. Doughnut Phân bổ vốn (50.000.000 VNĐ)</h2>
              <div className="h-64 flex justify-center">
                <Doughnut
                  data={{
                    labels: finance.capitalAllocation.map((c) => `${c.category} (${c.percentage}%)`),
                    datasets: [
                      {
                        data: finance.capitalAllocation.map((c) => c.amount),
                        backgroundColor: ['#6F8273', '#9EB3A2', '#EED6D3', '#C78A88'],
                        borderWidth: 1,
                      },
                    ],
                  }}
                  options={{ maintainAspectRatio: false, plugins: { legend: { position: 'bottom' } } }}
                />
              </div>
            </div>

            {/* Biểu đồ 2: Cơ cấu chi phí cố định */}
            <div className="rounded-3xl border border-[#E6DFD3] bg-white p-6 space-y-4">
              <h2 className="font-serif-display text-2xl font-semibold">2. Cơ cấu chi phí cố định / tháng</h2>
              <div className="h-64">
                <Bar
                  data={{
                    labels: finance.fixedCosts.map((c) => c.category),
                    datasets: [
                      {
                        label: 'Chi phí tháng (VNĐ)',
                        data: finance.fixedCosts.map((c) => c.monthly_amount),
                        backgroundColor: '#C78A88',
                        borderRadius: 8,
                      },
                    ],
                  }}
                  options={{ maintainAspectRatio: false }}
                />
              </div>
            </div>

            {/* Biểu đồ 3: So sánh Giá bán và Giá vốn */}
            <div className="rounded-3xl border border-[#E6DFD3] bg-white p-6 space-y-4">
              <h2 className="font-serif-display text-2xl font-semibold">3. So sánh Giá bán & Giá vốn sản phẩm</h2>
              <div className="h-64">
                <Bar
                  data={{
                    labels: finance.products.map((p) => p.name),
                    datasets: [
                      {
                        label: 'Giá bán (VNĐ)',
                        data: finance.products.map((p) => p.selling_price),
                        backgroundColor: '#6F8273',
                        borderRadius: 6,
                      },
                      {
                        label: 'Giá vốn (VNĐ)',
                        data: finance.products.map((p) => p.cost_price),
                        backgroundColor: '#E5DDD0',
                        borderRadius: 6,
                      },
                    ],
                  }}
                  options={{ maintainAspectRatio: false }}
                />
              </div>
            </div>

            {/* Biểu đồ 4: Lãi gộp từng sản phẩm */}
            <div className="rounded-3xl border border-[#E6DFD3] bg-white p-6 space-y-4">
              <h2 className="font-serif-display text-2xl font-semibold">4. Lãi gộp từng sản phẩm</h2>
              <div className="h-64">
                <Bar
                  data={{
                    labels: finance.products.map((p) => p.name),
                    datasets: [
                      {
                        label: 'Lãi gộp / đơn (VNĐ)',
                        data: finance.products.map((p) => p.gross_profit),
                        backgroundColor: '#4F6153',
                        borderRadius: 8,
                      },
                    ],
                  }}
                  options={{ maintainAspectRatio: false }}
                />
              </div>
            </div>
          </div>

          {/* Biểu đồ 5: Điểm hòa vốn */}
          <div className="rounded-3xl border border-[#E6DFD3] bg-white p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-serif-display text-2xl font-semibold">
                5. Phân tích Điểm hòa vốn (~{overview.break_even_min_orders}–{overview.break_even_max_orders} đơn/tháng)
              </h2>
              <span className="text-xs text-[#656E66]">
                Đường chi phí cố định: {formatVND(overview.monthly_fixed_cost)}/tháng
              </span>
            </div>
            <div className="h-72">
              <Line
                data={{
                  labels: orderSteps.map((n) => `${n} đơn`),
                  datasets: [
                    {
                      label: 'Tổng lãi gộp tích lũy (VNĐ)',
                      data: orderSteps.map((n) => n * avgGrossProfit),
                      borderColor: '#6F8273',
                      backgroundColor: 'rgba(111, 130, 115, 0.18)',
                      tension: 0.25,
                      fill: true,
                    },
                    {
                      label: 'Chi phí cố định/tháng (4.305.150 VNĐ)',
                      data: orderSteps.map(() => overview.monthly_fixed_cost),
                      borderColor: '#C78A88',
                      borderDash: [6, 6],
                      pointRadius: 0,
                    },
                  ],
                }}
                options={{ maintainAspectRatio: false }}
              />
            </div>
          </div>

          {/* 2. BẢNG GIÁ SẢN PHẨM (Có thể cập nhật) */}
          <div className="rounded-3xl border border-[#E6DFD3] bg-white p-6 space-y-4">
            <h2 className="font-serif-display text-2xl font-semibold">Bảng giá & Biên lợi nhuận sản phẩm (Chỉnh sửa trực tiếp)</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-[#E6DFD3] text-[11px] uppercase tracking-wider text-[#656E66]">
                    <th className="py-3 px-2">Sản phẩm</th>
                    <th className="py-3 px-2">Giá bán (VNĐ)</th>
                    <th className="py-3 px-2">Giá vốn (VNĐ)</th>
                    <th className="py-3 px-2">Lãi gộp (VNĐ)</th>
                    <th className="py-3 px-2 text-right">Lưu</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1ECE2]">
                  {editProducts.map((p, idx) => (
                    <tr key={p.id}>
                      <td className="py-2.5 px-2 font-medium">{p.name}</td>
                      <td className="py-2.5 px-2">
                        <input
                          type="number"
                          value={p.selling_price}
                          onChange={(e) => {
                            const copy = [...editProducts];
                            copy[idx] = { ...p, selling_price: Number(e.target.value) };
                            setEditProducts(copy);
                          }}
                          className="w-32 rounded-lg border border-[#E2DDD3] px-2.5 py-1 text-sm"
                        />
                      </td>
                      <td className="py-2.5 px-2">
                        <input
                          type="number"
                          value={p.cost_price}
                          onChange={(e) => {
                            const copy = [...editProducts];
                            copy[idx] = { ...p, cost_price: Number(e.target.value) };
                            setEditProducts(copy);
                          }}
                          className="w-32 rounded-lg border border-[#E2DDD3] px-2.5 py-1 text-sm"
                        />
                      </td>
                      <td className="py-2.5 px-2 font-semibold text-[#4F6153]">
                        {formatVND(p.selling_price - p.cost_price)}
                      </td>
                      <td className="py-2.5 px-2 text-right">
                        <button
                          type="button"
                          onClick={() => saveProduct(p)}
                          className="inline-flex items-center gap-1 rounded-full bg-[#E6EDE7] px-3 py-1.5 text-xs font-medium text-[#4F6153] hover:bg-[#6F8273] hover:text-white"
                        >
                          <Save className="h-3.5 w-3.5" />
                          Lưu
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* 3 & 4. CHI PHÍ CỐ ĐỊNH & PHÂN BỔ VỐN */}
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-3xl border border-[#E6DFD3] bg-white p-6 space-y-4">
              <h2 className="font-serif-display text-2xl font-semibold">Chi tiết Chi phí cố định (7 hạng mục)</h2>
              <div className="space-y-2.5">
                {editFixedCosts.map((fc, idx) => (
                  <div key={fc.id} className="flex items-center justify-between gap-2 rounded-2xl bg-[#FBF9F5] p-3 border border-[#EDE7DC]">
                    <div className="flex-1">
                      <p className="text-sm font-medium text-[#2D332E]">{fc.category}</p>
                      <p className="text-[11px] text-[#656E66]">{fc.note}</p>
                    </div>
                    <input
                      type="number"
                      value={fc.monthly_amount}
                      onChange={(e) => {
                        const copy = [...editFixedCosts];
                        copy[idx] = { ...fc, monthly_amount: Number(e.target.value) };
                        setEditFixedCosts(copy);
                      }}
                      className="w-28 rounded-lg border border-[#E2DDD3] bg-white px-2.5 py-1 text-xs font-semibold"
                    />
                    <button
                      type="button"
                      onClick={() => saveFixedCost(fc)}
                      className="rounded-lg bg-[#6F8273] p-1.5 text-white"
                      title="Lưu hạng mục"
                    >
                      <Save className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-3xl border border-[#E6DFD3] bg-white p-6 space-y-4">
              <h2 className="font-serif-display text-2xl font-semibold">Phân bổ vốn đầu tư (40 / 30 / 20 / 10)</h2>
              <div className="space-y-2.5">
                {editCapital.map((cap, idx) => (
                  <div key={cap.id} className="flex items-center justify-between gap-2 rounded-2xl bg-[#FBF9F5] p-3 border border-[#EDE7DC]">
                    <div className="flex-1">
                      <p className="text-sm font-medium text-[#2D332E]">{cap.category}</p>
                    </div>
                    <input
                      type="number"
                      value={cap.percentage}
                      onChange={(e) => {
                        const copy = [...editCapital];
                        copy[idx] = { ...cap, percentage: Number(e.target.value) };
                        setEditCapital(copy);
                      }}
                      className="w-16 rounded-lg border border-[#E2DDD3] bg-white px-2 py-1 text-xs text-center"
                    />
                    <span className="text-xs text-[#656E66]">%</span>
                    <input
                      type="number"
                      value={cap.amount}
                      onChange={(e) => {
                        const copy = [...editCapital];
                        copy[idx] = { ...cap, amount: Number(e.target.value) };
                        setEditCapital(copy);
                      }}
                      className="w-28 rounded-lg border border-[#E2DDD3] bg-white px-2.5 py-1 text-xs font-semibold"
                    />
                    <button
                      type="button"
                      onClick={() => saveCapital(cap)}
                      className="rounded-lg bg-[#6F8273] p-1.5 text-white"
                      title="Lưu phân bổ vốn"
                    >
                      <Save className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB ĐƠN THIẾT KẾ */}
      {tab === 'orders' && (
        <div className="rounded-3xl border border-[#E6DFD3] bg-white p-6 space-y-4">
          <h2 className="font-serif-display text-2xl font-semibold">Danh sách Đơn đặt thiệp & Thiết kế đã lưu</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-[#E6DFD3] text-[11px] uppercase tracking-wider text-[#656E66]">
                  <th className="py-3 px-2">Mã</th>
                  <th className="py-3 px-2">Khách hàng</th>
                  <th className="py-3 px-2">Gói sản phẩm</th>
                  <th className="py-3 px-2">Cặp đôi / Sự kiện</th>
                  <th className="py-3 px-2">Mã GT</th>
                  <th className="py-3 px-2">Giá trị</th>
                  <th className="py-3 px-2">Trạng thái</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1ECE2]">
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td className="py-3 px-2 font-medium">#{o.id}</td>
                    <td className="py-3 px-2">
                      <p className="font-medium">{o.customer_name || 'Khách tự thiết kế'}</p>
                      <p className="text-xs text-[#656E66]">{o.customer_phone}</p>
                    </td>
                    <td className="py-3 px-2">{o.package_type}</td>
                    <td className="py-3 px-2">{o.bride_name ? `${o.bride_name} & ${o.groom_name}` : o.title}</td>
                    <td className="py-3 px-2 text-xs">{o.referral_code || '—'}</td>
                    <td className="py-3 px-2 font-semibold text-[#4F6153]">{formatVND(o.total_price)}</td>
                    <td className="py-3 px-2">
                      <select
                        value={o.status}
                        onChange={(e) => handleUpdateOrderStatus(o.id, e.target.value)}
                        className="rounded-full border border-[#E2DDD3] bg-[#FBF9F5] px-3 py-1 text-xs"
                      >
                        <option value="saved">Đã lưu thiết kế</option>
                        <option value="ordered">Chờ xác nhận</option>
                        <option value="confirmed">Đã xác nhận</option>
                        <option value="completed">Hoàn thành</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB ĐỐI TÁC B2B */}
      {tab === 'partners' && (
        <div className="space-y-6">
          <div className="rounded-3xl border border-[#E6DFD3] bg-white p-6 space-y-4">
            <h2 className="font-serif-display text-2xl font-semibold">Thêm đối tác B2B & Mã giới thiệu mới</h2>
            <form onSubmit={handleAddPartner} className="grid gap-3 sm:grid-cols-5">
              <input
                type="text"
                required
                placeholder="Tên đối tác *"
                value={newPartner.partner_name}
                onChange={(e) => setNewPartner({ ...newPartner, partner_name: e.target.value })}
                className="rounded-xl border border-[#E2DDD3] px-3 py-2 text-sm"
              />
              <select
                value={newPartner.partner_type}
                onChange={(e) => setNewPartner({ ...newPartner, partner_type: e.target.value })}
                className="rounded-xl border border-[#E2DDD3] px-3 py-2 text-sm"
              >
                <option>Wedding Planner</option>
                <option>Studio chụp ảnh cưới</option>
                <option>Nhà hàng tiệc cưới</option>
              </select>
              <input
                type="tel"
                placeholder="SĐT liên hệ"
                value={newPartner.contact_phone}
                onChange={(e) => setNewPartner({ ...newPartner, contact_phone: e.target.value })}
                className="rounded-xl border border-[#E2DDD3] px-3 py-2 text-sm"
              />
              <input
                type="text"
                required
                placeholder="Mã giới thiệu (VD: STUDIO-YEN) *"
                value={newPartner.referral_code}
                onChange={(e) => setNewPartner({ ...newPartner, referral_code: e.target.value.toUpperCase() })}
                className="rounded-xl border border-[#E2DDD3] px-3 py-2 text-sm uppercase"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#6F8273] px-4 py-2 text-sm font-medium text-white"
              >
                <Plus className="h-4 w-4" />
                Thêm đối tác
              </button>
            </form>
          </div>

          <div className="rounded-3xl border border-[#E6DFD3] bg-white p-6 space-y-4">
            <h2 className="font-serif-display text-2xl font-semibold">Bảng thống kê đơn hàng đối tác B2B</h2>
            <p className="text-xs text-[#656E66]">
              Lưu ý theo chính sách đối tác: Tỷ lệ chia sẻ doanh thu được trao đổi theo thỏa thuận riêng với từng đối tác, không tự ấn định phần trăm cố định khi chưa ký kết thực tế.
            </p>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-[#E6DFD3] text-[11px] uppercase tracking-wider text-[#656E66]">
                    <th className="py-3 px-2">Đối tác</th>
                    <th className="py-3 px-2">Loại hình</th>
                    <th className="py-3 px-2">Mã giới thiệu</th>
                    <th className="py-3 px-2">Số đơn</th>
                    <th className="py-3 px-2">Doanh thu ghi nhận</th>
                    <th className="py-3 px-2">Thỏa thuận hợp tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1ECE2]">
                  {partners.map((pt) => (
                    <tr key={pt.id}>
                      <td className="py-3 px-2 font-medium">
                        {pt.partner_name}
                        <p className="text-[11px] text-[#656E66]">{pt.contact_phone}</p>
                      </td>
                      <td className="py-3 px-2">{pt.partner_type}</td>
                      <td className="py-3 px-2">
                        <span className="rounded-full bg-[#E6EDE7] px-3 py-1 text-xs font-semibold text-[#4F6153]">
                          {pt.referral_code}
                        </span>
                      </td>
                      <td className="py-3 px-2 font-semibold">{pt.orders_count}</td>
                      <td className="py-3 px-2 font-semibold text-[#4F6153]">{formatVND(pt.total_revenue)}</td>
                      <td className="py-3 px-2 text-xs text-[#656E66]">{pt.agreement_note}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
