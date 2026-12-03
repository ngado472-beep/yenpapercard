export function formatVND(amount) {
  return `${Number(amount || 0).toLocaleString('vi-VN')} VNĐ`;
}

export function formatDateVN(dateStr) {
  if (!dateStr) return 'Chưa cập nhật';
  const parts = String(dateStr).split('-');
  if (parts.length === 3) {
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }
  return dateStr;
}

export function getZaloShareUrl(inviteUrl, text) {
  return `https://sp.zalo.me/share_inline?d=${encodeURIComponent(btoa(unescape(encodeURIComponent(JSON.stringify({ url: inviteUrl, title: text })))))}`;
}

export function getMessengerShareUrl(inviteUrl) {
  return `https://www.facebook.com/dialog/send?link=${encodeURIComponent(inviteUrl)}&app_id=291494419107518&redirect_uri=${encodeURIComponent(inviteUrl)}`;
}
