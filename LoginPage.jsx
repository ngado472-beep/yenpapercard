import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, UserPlus, ShieldCheck } from 'lucide-react';
import { apiRequest } from '../utils/api';

export default function LoginPage({ onAuthSuccess }) {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const endpoint = mode === 'login' ? '/api/auth/login' : '/api/auth/register';
      const payload = mode === 'login'
        ? { email, password }
        : { name, email, phone, password };

      const res = await apiRequest(endpoint, {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      onAuthSuccess(res.user);
      if (res.user.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="paper-grain flex min-h-[78vh] items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border border-[#E6DFD3] bg-white p-7 sm:p-9 card-shadow space-y-6">
        <div className="text-center space-y-2">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#E6EDE7] text-[#4F6153]">
            {mode === 'login' ? <Lock className="h-5 w-5" /> : <UserPlus className="h-5 w-5" />}
          </div>
          <h1 className="font-serif-display text-3xl font-semibold text-[#2D332E]">
            {mode === 'login' ? 'Đăng nhập Quản trị & Chủ tiệc' : 'Tạo tài khoản Chủ tiệc'}
          </h1>
          <p className="text-xs text-[#656E66]">
            Khu vực bảo mật danh sách khách mời, sổ tay tiền mừng và dữ liệu kinh doanh.
          </p>
        </div>

        <div className="grid grid-cols-2 rounded-full bg-[#F3EDE3] p-1 text-xs font-medium">
          <button
            type="button"
            onClick={() => { setMode('login'); setError(''); }}
            className={`rounded-full py-2 transition ${mode === 'login' ? 'bg-white text-[#2D332E] shadow-xs' : 'text-[#656E66]'}`}
          >
            Đăng nhập
          </button>
          <button
            type="button"
            onClick={() => { setMode('register'); setError(''); }}
            className={`rounded-full py-2 transition ${mode === 'register' ? 'bg-white text-[#2D332E] shadow-xs' : 'text-[#656E66]'}`}
          >
            Đăng ký Chủ tiệc
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <>
              <div>
                <label className="block text-xs font-medium text-[#4C544D] mb-1">Họ và tên / Tên cặp đôi *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ví dụ: Ngọc Mai & Quốc Bảo"
                  className="w-full rounded-xl border border-[#E2DDD3] bg-[#FBF9F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#6F8273]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#4C544D] mb-1">Số điện thoại</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="09xx xxx xxx"
                  className="w-full rounded-xl border border-[#E2DDD3] bg-[#FBF9F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#6F8273]"
                />
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-medium text-[#4C544D] mb-1">Email *</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full rounded-xl border border-[#E2DDD3] bg-[#FBF9F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#6F8273]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#4C544D] mb-1">Mật khẩu *</label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Tối thiểu 6 ký tự"
              className="w-full rounded-xl border border-[#E2DDD3] bg-[#FBF9F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#6F8273]"
            />
          </div>

          {error && (
            <div className="rounded-xl bg-[#F5E4E2] px-3.5 py-2.5 text-xs text-[#7B4543]">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-[#6F8273] py-3 text-sm font-medium text-white hover:bg-[#4F6153] disabled:opacity-60 transition"
          >
            {loading
              ? 'Đang xác thực...'
              : mode === 'login'
              ? 'Đăng nhập hệ thống'
              : 'Tạo tài khoản & Bắt đầu'}
          </button>
        </form>

        <div className="flex items-start gap-2 rounded-2xl bg-[#F3EDE3]/70 p-3.5 text-[11px] text-[#5C645D]">
          <ShieldCheck className="h-4 w-4 shrink-0 text-[#6F8273] mt-0.5" />
          <p>
            Xác thực phiên bằng cookie bảo mật phía máy chủ. Tài khoản quản trị doanh nghiệp và tài khoản chủ tiệc được phân quyền riêng biệt (xem hướng dẫn thuyết trình trong tài liệu bàn giao).
          </p>
        </div>
      </div>
    </div>
  );
}
