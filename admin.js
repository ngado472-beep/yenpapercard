import express from 'express';
import { db } from '../db.js';
import { requireRole } from '../auth.js';

const router = express.Router();
router.use(requireRole('admin'));

function getFinancePayload() {
  const overview = db.prepare('SELECT * FROM finance_overview WHERE id = 1').get();
  const products = db.prepare('SELECT * FROM finance_products ORDER BY id ASC').all();
  const fixedCosts = db.prepare('SELECT * FROM finance_fixed_costs ORDER BY id ASC').all();
  const capitalAllocation = db.prepare('SELECT * FROM finance_capital_allocation ORDER BY id ASC').all();
  return { overview, products, fixedCosts, capitalAllocation };
}

router.get('/finance', (req, res) => {
  res.json(getFinancePayload());
});

router.put('/finance/overview', (req, res) => {
  const b = req.body || {};
  const current = db.prepare('SELECT * FROM finance_overview WHERE id = 1').get();
  db.prepare(`
    UPDATE finance_overview SET
      proposed_capital = ?, monthly_fixed_cost = ?, annual_fixed_cost = ?,
      break_even_min_orders = ?, break_even_max_orders = ?, updated_at = datetime('now')
    WHERE id = 1
  `).run(
    Number(b.proposed_capital ?? current.proposed_capital),
    Number(b.monthly_fixed_cost ?? current.monthly_fixed_cost),
    Number(b.annual_fixed_cost ?? current.annual_fixed_cost),
    Number(b.break_even_min_orders ?? current.break_even_min_orders),
    Number(b.break_even_max_orders ?? current.break_even_max_orders)
  );
  res.json(getFinancePayload());
});

router.put('/finance/products/:id', (req, res) => {
  const id = Number(req.params.id);
  const prod = db.prepare('SELECT * FROM finance_products WHERE id = ?').get(id);
  if (!prod) return res.status(404).json({ error: 'Không tìm thấy sản phẩm.' });
  const b = req.body || {};
  const sellingPrice = Math.max(0, Number(b.selling_price ?? prod.selling_price));
  const costPrice = Math.max(0, Number(b.cost_price ?? prod.cost_price));
  const grossProfit = sellingPrice - costPrice;
  db.prepare('UPDATE finance_products SET name = ?, selling_price = ?, cost_price = ?, gross_profit = ? WHERE id = ?')
    .run(b.name ?? prod.name, sellingPrice, costPrice, grossProfit, id);
  res.json(getFinancePayload());
});

router.put('/finance/fixed-costs/:id', (req, res) => {
  const id = Number(req.params.id);
  const item = db.prepare('SELECT * FROM finance_fixed_costs WHERE id = ?').get(id);
  if (!item) return res.status(404).json({ error: 'Không tìm thấy hạng mục chi phí.' });
  const b = req.body || {};
  const monthlyAmount = Math.max(0, Number(b.monthly_amount ?? item.monthly_amount));
  db.prepare('UPDATE finance_fixed_costs SET category = ?, monthly_amount = ?, note = ? WHERE id = ?')
    .run(b.category ?? item.category, monthlyAmount, b.note ?? item.note, id);

  const sumRow = db.prepare('SELECT SUM(monthly_amount) AS total FROM finance_fixed_costs').get();
  const monthlyTotal = Number(sumRow?.total || 0);
  db.prepare("UPDATE finance_overview SET monthly_fixed_cost = ?, annual_fixed_cost = ?, updated_at = datetime('now') WHERE id = 1")
    .run(monthlyTotal, monthlyTotal * 12);

  res.json(getFinancePayload());
});

router.put('/finance/capital/:id', (req, res) => {
  const id = Number(req.params.id);
  const item = db.prepare('SELECT * FROM finance_capital_allocation WHERE id = ?').get(id);
  if (!item) return res.status(404).json({ error: 'Không tìm thấy hạng mục vốn.' });
  const b = req.body || {};
  const percentage = Math.max(0, Math.min(100, Number(b.percentage ?? item.percentage)));
  const amount = Math.max(0, Number(b.amount ?? item.amount));
  db.prepare('UPDATE finance_capital_allocation SET category = ?, percentage = ?, amount = ? WHERE id = ?')
    .run(b.category ?? item.category, percentage, amount, id);

  const sumCap = db.prepare('SELECT SUM(amount) AS total FROM finance_capital_allocation').get();
  db.prepare("UPDATE finance_overview SET proposed_capital = ?, updated_at = datetime('now') WHERE id = 1")
    .run(Number(sumCap?.total || 0));

  res.json(getFinancePayload());
});

router.get('/orders', (req, res) => {
  const orders = db.prepare('SELECT * FROM designs ORDER BY created_at DESC').all();
  res.json({ orders });
});

router.put('/orders/:id', (req, res) => {
  const id = Number(req.params.id);
  const order = db.prepare('SELECT * FROM designs WHERE id = ?').get(id);
  if (!order) return res.status(404).json({ error: 'Không tìm thấy đơn hàng.' });
  const status = ['saved', 'ordered', 'confirmed', 'completed'].includes(req.body?.status)
    ? req.body.status
    : order.status;
  db.prepare('UPDATE designs SET status = ? WHERE id = ?').run(status, id);
  res.json({ order: db.prepare('SELECT * FROM designs WHERE id = ?').get(id) });
});

router.get('/partners', (req, res) => {
  const partners = db.prepare('SELECT * FROM partner_referrals ORDER BY id DESC').all();
  res.json({ partners });
});

router.post('/partners', (req, res) => {
  const b = req.body || {};
  if (!b.partner_name || !b.partner_type || !b.referral_code) {
    return res.status(400).json({ error: 'Vui lòng nhập tên đối tác, loại hình và mã giới thiệu.' });
  }
  const code = String(b.referral_code).trim().toUpperCase();
  const exists = db.prepare('SELECT id FROM partner_referrals WHERE referral_code = ?').get(code);
  if (exists) return res.status(409).json({ error: 'Mã giới thiệu này đã tồn tại.' });

  const r = db.prepare(`
    INSERT INTO partner_referrals (partner_name, partner_type, contact_phone, referral_code, orders_count, total_revenue, agreement_note, is_demo)
    VALUES (?, ?, ?, ?, 0, 0, ?, 0)
  `).run(
    String(b.partner_name).trim(),
    String(b.partner_type).trim(),
    String(b.contact_phone || '').trim(),
    code,
    String(b.agreement_note || 'Chia sẻ doanh thu theo thỏa thuận hợp tác riêng').trim()
  );
  res.status(201).json({ partner: db.prepare('SELECT * FROM partner_referrals WHERE id = ?').get(r.lastInsertRowid) });
});

export default router;
