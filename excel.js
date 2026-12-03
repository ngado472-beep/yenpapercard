import * as XLSX from 'xlsx';

export function exportToExcel(sheets, filename) {
  const wb = XLSX.utils.book_new();
  for (const { name, rows } of sheets) {
    const ws = XLSX.utils.json_to_sheet(rows.length ? rows : [{ 'Thông báo': 'Chưa có dữ liệu' }]);
    XLSX.utils.book_append_sheet(wb, ws, name.slice(0, 31));
  }
  XLSX.writeFile(wb, filename);
}

export function downloadGuestTemplateExcel() {
  exportToExcel(
    [
      {
        name: 'DanhSachKhachMoi',
        rows: [
          { 'Họ và tên': 'Nguyễn Thị Thu Hương', 'Nhóm khách': 'Nhà gái', 'Số điện thoại': '0903123456', 'Số người dự kiến': 2, 'Ghi chú': 'Bàn gia đình' },
          { 'Họ và tên': 'Trần Minh Quang', 'Nhóm khách': 'Bạn bè', 'Số điện thoại': '0918654321', 'Số người dự kiến': 1, 'Ghi chú': 'Bạn đại học' },
        ],
      },
    ],
    'mau-danh-sach-khach-yen.xlsx'
  );
}

export async function parseGuestExcelFile(file) {
  const buffer = await file.arrayBuffer();
  const wb = XLSX.read(buffer, { type: 'array' });
  const firstSheet = wb.Sheets[wb.SheetNames[0]];
  const rawRows = XLSX.utils.sheet_to_json(firstSheet, { defval: '' });

  return rawRows
    .map((row) => {
      const normalized = {};
      for (const [k, v] of Object.entries(row)) {
        normalized[k.trim().toLowerCase()] = String(v).trim();
      }
      const fullName =
        normalized['họ và tên'] ||
        normalized['tên khách'] ||
        normalized['họ tên'] ||
        normalized['ten khach'] ||
        normalized['name'] ||
        normalized['full_name'] ||
        Object.values(row)[0] ||
        '';
      const guestGroup =
        normalized['nhóm khách'] ||
        normalized['nhóm'] ||
        normalized['mối quan hệ'] ||
        normalized['group'] ||
        'Bạn bè';
      const phone =
        normalized['số điện thoại'] ||
        normalized['điện thoại'] ||
        normalized['sdt'] ||
        normalized['phone'] ||
        '';
      const countRaw =
        normalized['số người dự kiến'] ||
        normalized['số người'] ||
        normalized['số người tham dự'] ||
        normalized['count'] ||
        '1';
      const notes =
        normalized['ghi chú'] ||
        normalized['notes'] ||
        '';

      return {
        full_name: String(fullName).trim(),
        guest_group: String(guestGroup || 'Bạn bè').trim(),
        phone: String(phone).trim(),
        attendee_count: Math.max(1, parseInt(countRaw, 10) || 1),
        notes: String(notes).trim(),
      };
    })
    .filter((g) => g.full_name.length > 0);
}
