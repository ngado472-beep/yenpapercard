import express from 'express';
import crypto from 'node:crypto';
import { db } from '../db.js';
import { requireAuth } from '../auth.js';

const router = express.Router();
router.use(requireAuth);

function getAuthorizedEvent(eventId, user) {
  const event = db.prepare('SELECT * FROM events WHERE id = ?').get(eventId);
  if (!event) return { error: 'Không tìm thấy sự kiện.', status: 404 };
  if (user.role !== 'admin' && event.owner_id !== user.id) {
    return { error: 'Bạn không có quyền truy cập dữ liệu sự kiện này.', status: 403 };
  }
  return { event };
}

router.get('/', (req, res) => {
  const rows = req.user.role === 'admin'
    ? db.prepare('SELECT * FROM events ORDER BY is_demo ASC, created_at DESC').all()
    : db.prepare('SELECT * FROM events WHERE owner_id = ? ORDER BY is_demo ASC, created_at DESC').all(req.user.id);
  res.json({ events: rows });
});

router.post('/', (req, res) => {
  const b = req.body || {};
  if (!b.title || !b.event_date || !b.venue_name) {
    return res.status(400).json({ error: 'Vui lòng nhập tên sự kiện, ngày tổ chức và địa điểm.' });
  }
  const slugBase = String(b.title)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'su-kien';
  const slug = `${slugBase}-${crypto.randomBytes(2).toString('hex')}`;

  const resInsert = db.prepare(`
    INSERT INTO events (
      owner_id, slug, title, event_type, package_tier,
      bride_name, groom_name, event_date, event_time, venue_name, venue_address,
      maps_url, schedule_json, invitation_text, primary_color, bg_color, font_heading,
      max_per_table, reserve_tables, is_demo
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)
  `).run(
    req.user.id,
    slug,
    String(b.title).trim(),
    String(b.event_type || 'Thiệp cưới'),
    String(b.package_tier || 'premium'),
    String(b.bride_name || '').trim(),
    String(b.groom_name || '').trim(),
    String(b.event_date).trim(),
    String(b.event_time || '18:00').trim(),
    String(b.venue_name).trim(),
    String(b.venue_address || '').trim(),
    String(b.maps_url || '').trim(),
    JSON.stringify(Array.isArray(b.schedule) ? b.schedule : []),
    String(b.invitation_text || 'Trân trọng kính mời Quý khách đến chung vui cùng gia đình chúng tôi.').trim(),
    String(b.primary_color || '#6F8273'),
    String(b.bg_color || '#FBF9F5'),
    String(b.font_heading || 'Cormorant Garamond'),
    Number(b.max_per_table || 10),
    Number(b.reserve_tables || 2)
  );
  const created = db.prepare('SELECT * FROM events WHERE id = ?').get(resInsert.lastInsertRowid);
  res.status(201).json({ event: created });
});

router.put('/:id', (req, res) => {
  const authCheck = getAuthorizedEvent(Number(req.params.id), req.user);
  if (authCheck.error) return res.status(authCheck.status).json({ error: authCheck.error });

  const b = req.body || {};
  const ev = authCheck.event;
  db.prepare(`
    UPDATE events SET
      title = ?, bride_name = ?, groom_name = ?, event_date = ?, event_time = ?,
      venue_name = ?, venue_address = ?, maps_url = ?, invitation_text = ?,
      max_per_table = ?, reserve_tables = ?, schedule_json = ?
    WHERE id = ?
  `).run(
    b.title ?? ev.title,
    b.bride_name ?? ev.bride_name,
    b.groom_name ?? ev.groom_name,
    b.event_date ?? ev.event_date,
    b.event_time ?? ev.event_time,
    b.venue_name ?? ev.venue_name,
    b.venue_address ?? ev.venue_address,
    b.maps_url ?? ev.maps_url,
    b.invitation_text ?? ev.invitation_text,
    Math.max(4, Math.min(20, Number(b.max_per_table ?? ev.max_per_table))),
    Math.max(0, Math.min(20, Number(b.reserve_tables ?? ev.reserve_tables))),
    b.schedule ? JSON.stringify(b.schedule) : ev.schedule_json,
    ev.id
  );
  const updated = db.prepare('SELECT * FROM events WHERE id = ?').get(ev.id);
  res.json({ event: updated });
});

router.delete('/:id', (req, res) => {
  const authCheck = getAuthorizedEvent(Number(req.params.id), req.user);
  if (authCheck.error) return res.status(authCheck.status).json({ error: authCheck.error });
  db.prepare('DELETE FROM events WHERE id = ?').run(authCheck.event.id);
  res.json({ ok: true });
});

router.get('/:id/overview', (req, res) => {
  const authCheck = getAuthorizedEvent(Number(req.params.id), req.user);
  if (authCheck.error) return res.status(authCheck.status).json({ error: authCheck.error });
  const ev = authCheck.event;

  const guests = db.prepare('SELECT * FROM guests WHERE event_id = ? ORDER BY id ASC').all(ev.id);
  const reminders = db.prepare('SELECT * FROM reminders WHERE event_id = ? ORDER BY id DESC').all(ev.id);
  const gifts = db.prepare('SELECT * FROM gifts WHERE event_id = ? ORDER BY id DESC').all(ev.id);
  const thankYous = db.prepare('SELECT * FROM thank_you_reminders WHERE event_id = ? ORDER BY remind_date ASC, id DESC').all(ev.id);

  const totalGuests = guests.length;
  const attendingInvites = guests.filter((g) => g.rsvp_status === 'attending');
  const declinedInvites = guests.filter((g) => g.rsvp_status === 'declined');
  const pendingInvites = guests.filter((g) => g.rsvp_status === 'pending');

  const confirmedHeadcount = attendingInvites.reduce((sum, g) => sum + Number(g.attendee_count || 0), 0);
  const unconfirmedHeadcount = pendingInvites.reduce((sum, g) => sum + Number(g.attendee_count || 1), 0);
  const respondedCount = attendingInvites.length + declinedInvites.length;
  const responseRate = totalGuests > 0 ? Math.round((respondedCount / totalGuests) * 100) : 0;

  const maxPerTable = Math.max(1, Number(ev.max_per_table || 10));
  const reserveTables = Math.max(0, Number(ev.reserve_tables || 2));
  const expectedTables = Math.ceil(confirmedHeadcount / maxPerTable);
  const suggestedTotalTables = expectedTables + reserveTables;

  const totalGiftAmount = gifts.reduce((sum, g) => sum + Number(g.amount || 0), 0);

  res.json({
    event: {
      ...ev,
      schedule: JSON.parse(ev.schedule_json || '[]'),
      gallery: JSON.parse(ev.gallery_json || '[]'),
      is_demo: Boolean(ev.is_demo),
    },
    stats: {
      totalGuests,
      attendingCount: attendingInvites.length,
      declinedCount: declinedInvites.length,
      pendingCount: pendingInvites.length,
      confirmedHeadcount,
      unconfirmedHeadcount,
      responseRate,
      expectedTables,
      reserveTables,
      suggestedTotalTables,
      totalGiftAmount,
    },
    guests,
    reminders,
    gifts,
    thankYous,
  });
});

// Guests CRUD + Bulk Excel import
router.post('/:id/guests', (req, res) => {
  const authCheck = getAuthorizedEvent(Number(req.params.id), req.user);
  if (authCheck.error) return res.status(authCheck.status).json({ error: authCheck.error });

  const body = req.body || {};
  const list = Array.isArray(body.guests) ? body.guests : [body];
  const insertStmt = db.prepare(`
    INSERT INTO guests (event_id, token, full_name, guest_group, phone, rsvp_status, attendee_count, notes)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const created = [];
  for (const item of list) {
    if (!item?.full_name || !String(item.full_name).trim()) continue;
    const token = crypto.randomBytes(4).toString('hex');
    const rsvp = ['pending', 'attending', 'declined'].includes(item.rsvp_status) ? item.rsvp_status : 'pending';
    const count = rsvp === 'declined' ? 0 : Math.max(1, Number(item.attendee_count || 1));
    const r = insertStmt.run(
      authCheck.event.id,
      token,
      String(item.full_name).trim(),
      String(item.guest_group || 'Bạn bè').trim(),
      String(item.phone || '').trim(),
      rsvp,
      count,
      String(item.notes || '').trim()
    );
    created.push(db.prepare('SELECT * FROM guests WHERE id = ?').get(r.lastInsertRowid));
  }
  res.status(201).json({ guests: created });
});

router.put('/:id/guests/:guestId', (req, res) => {
  const authCheck = getAuthorizedEvent(Number(req.params.id), req.user);
  if (authCheck.error) return res.status(authCheck.status).json({ error: authCheck.error });

  const guest = db.prepare('SELECT * FROM guests WHERE id = ? AND event_id = ?').get(Number(req.params.guestId), authCheck.event.id);
  if (!guest) return res.status(404).json({ error: 'Không tìm thấy khách mời.' });

  const b = req.body || {};
  const rsvp = ['pending', 'attending', 'declined'].includes(b.rsvp_status) ? b.rsvp_status : guest.rsvp_status;
  const count = rsvp === 'declined' ? 0 : Math.max(1, Number(b.attendee_count ?? guest.attendee_count));
  db.prepare(`
    UPDATE guests SET full_name = ?, guest_group = ?, phone = ?, rsvp_status = ?, attendee_count = ?, notes = ?
    WHERE id = ?
  `).run(
    b.full_name ?? guest.full_name,
    b.guest_group ?? guest.guest_group,
    b.phone ?? guest.phone,
    rsvp,
    count,
    b.notes ?? guest.notes,
    guest.id
  );
  res.json({ guest: db.prepare('SELECT * FROM guests WHERE id = ?').get(guest.id) });
});

router.delete('/:id/guests/:guestId', (req, res) => {
  const authCheck = getAuthorizedEvent(Number(req.params.id), req.user);
  if (authCheck.error) return res.status(authCheck.status).json({ error: authCheck.error });
  db.prepare('DELETE FROM guests WHERE id = ? AND event_id = ?').run(Number(req.params.guestId), authCheck.event.id);
  res.json({ ok: true });
});

// Pre-Check Reminders (Explicitly marks Zalo ZNS / SMS / Email integration status honestly)
router.post('/:id/reminders', (req, res) => {
  const authCheck = getAuthorizedEvent(Number(req.params.id), req.user);
  if (authCheck.error) return res.status(authCheck.status).json({ error: authCheck.error });

  const b = req.body || {};
  const daysBefore = Number(b.days_before) === 1 ? 1 : 2;
  const channel = ['Zalo ZNS', 'SMS', 'Email'].includes(b.channel) ? b.channel : 'Zalo ZNS';
  if (!b.message_content || !String(b.message_content).trim()) {
    return res.status(400).json({ error: 'Vui lòng nhập nội dung nhắc lịch.' });
  }

  let guestName = String(b.guest_name || 'Tất cả khách chưa phản hồi').trim();
  let guestId = null;
  if (b.guest_id) {
    const g = db.prepare('SELECT id, full_name FROM guests WHERE id = ? AND event_id = ?').get(Number(b.guest_id), authCheck.event.id);
    if (g) {
      guestId = g.id;
      guestName = g.full_name;
    }
  }

  const integrationStatus = `Chưa tích hợp API ${channel} thực tế (Giao diện Demo)`;
  const deliveryStatus = 'Bản nháp Demo — Chưa gửi tự động';

  const result = db.prepare(`
    INSERT INTO reminders (event_id, guest_id, guest_name, days_before, channel, message_content, integration_status, delivery_status, sent_at, guest_reply)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, '', 'Chưa có phản hồi qua API')
  `).run(authCheck.event.id, guestId, guestName, daysBefore, channel, String(b.message_content).trim(), integrationStatus, deliveryStatus);

  res.status(201).json({ reminder: db.prepare('SELECT * FROM reminders WHERE id = ?').get(result.lastInsertRowid) });
});

router.put('/:id/reminders/:remId', (req, res) => {
  const authCheck = getAuthorizedEvent(Number(req.params.id), req.user);
  if (authCheck.error) return res.status(authCheck.status).json({ error: authCheck.error });
  const rem = db.prepare('SELECT * FROM reminders WHERE id = ? AND event_id = ?').get(Number(req.params.remId), authCheck.event.id);
  if (!rem) return res.status(404).json({ error: 'Không tìm thấy lịch nhắc.' });

  const b = req.body || {};
  db.prepare(`
    UPDATE reminders SET message_content = ?, guest_reply = ?, delivery_status = ?, sent_at = ?
    WHERE id = ?
  `).run(
    b.message_content ?? rem.message_content,
    b.guest_reply ?? rem.guest_reply,
    b.delivery_status ?? rem.delivery_status,
    b.sent_at ?? rem.sent_at,
    rem.id
  );
  res.json({ reminder: db.prepare('SELECT * FROM reminders WHERE id = ?').get(rem.id) });
});

// Post-Event Gifts Ledger (Private to authorized event host/admin)
router.post('/:id/gifts', (req, res) => {
  const authCheck = getAuthorizedEvent(Number(req.params.id), req.user);
  if (authCheck.error) return res.status(authCheck.status).json({ error: authCheck.error });
  const b = req.body || {};
  if (!b.guest_name || !String(b.guest_name).trim()) {
    return res.status(400).json({ error: 'Vui lòng nhập tên khách.' });
  }
  const r = db.prepare(`
    INSERT INTO gifts (event_id, guest_name, relationship, amount, gift_item, notes)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(
    authCheck.event.id,
    String(b.guest_name).trim(),
    String(b.relationship || 'Bạn bè').trim(),
    Math.max(0, Number(b.amount || 0)),
    String(b.gift_item || '').trim(),
    String(b.notes || '').trim()
  );
  res.status(201).json({ gift: db.prepare('SELECT * FROM gifts WHERE id = ?').get(r.lastInsertRowid) });
});

router.put('/:id/gifts/:giftId', (req, res) => {
  const authCheck = getAuthorizedEvent(Number(req.params.id), req.user);
  if (authCheck.error) return res.status(authCheck.status).json({ error: authCheck.error });
  const gift = db.prepare('SELECT * FROM gifts WHERE id = ? AND event_id = ?').get(Number(req.params.giftId), authCheck.event.id);
  if (!gift) return res.status(404).json({ error: 'Không tìm thấy mục tiền mừng.' });

  const b = req.body || {};
  db.prepare(`
    UPDATE gifts SET guest_name = ?, relationship = ?, amount = ?, gift_item = ?, notes = ?, updated_at = datetime('now')
    WHERE id = ?
  `).run(
    b.guest_name ?? gift.guest_name,
    b.relationship ?? gift.relationship,
    Math.max(0, Number(b.amount ?? gift.amount)),
    b.gift_item ?? gift.gift_item,
    b.notes ?? gift.notes,
    gift.id
  );
  res.json({ gift: db.prepare('SELECT * FROM gifts WHERE id = ?').get(gift.id) });
});

router.delete('/:id/gifts/:giftId', (req, res) => {
  const authCheck = getAuthorizedEvent(Number(req.params.id), req.user);
  if (authCheck.error) return res.status(authCheck.status).json({ error: authCheck.error });
  db.prepare('DELETE FROM gifts WHERE id = ? AND event_id = ?').run(Number(req.params.giftId), authCheck.event.id);
  res.json({ ok: true });
});

// Thank-you / Đáp lễ reminders
router.post('/:id/thank-you', (req, res) => {
  const authCheck = getAuthorizedEvent(Number(req.params.id), req.user);
  if (authCheck.error) return res.status(authCheck.status).json({ error: authCheck.error });
  const b = req.body || {};
  if (!b.recipient_name || !b.occasion || !b.remind_date) {
    return res.status(400).json({ error: 'Vui lòng nhập người cần đáp lễ, dịp và ngày nhắc.' });
  }
  const r = db.prepare(`
    INSERT INTO thank_you_reminders (event_id, gift_id, recipient_name, amount_or_gift, occasion, remind_date, status, notes)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    authCheck.event.id,
    b.gift_id || null,
    String(b.recipient_name).trim(),
    String(b.amount_or_gift || '').trim(),
    String(b.occasion).trim(),
    String(b.remind_date).trim(),
    b.status === 'completed' ? 'completed' : 'pending',
    String(b.notes || '').trim()
  );
  res.status(201).json({ thankYou: db.prepare('SELECT * FROM thank_you_reminders WHERE id = ?').get(r.lastInsertRowid) });
});

router.put('/:id/thank-you/:tyId', (req, res) => {
  const authCheck = getAuthorizedEvent(Number(req.params.id), req.user);
  if (authCheck.error) return res.status(authCheck.status).json({ error: authCheck.error });
  const ty = db.prepare('SELECT * FROM thank_you_reminders WHERE id = ? AND event_id = ?').get(Number(req.params.tyId), authCheck.event.id);
  if (!ty) return res.status(404).json({ error: 'Không tìm thấy lịch đáp lễ.' });

  const b = req.body || {};
  const nextStatus = ['pending', 'completed'].includes(b.status) ? b.status : ty.status;
  db.prepare(`
    UPDATE thank_you_reminders SET recipient_name = ?, amount_or_gift = ?, occasion = ?, remind_date = ?, status = ?, notes = ?
    WHERE id = ?
  `).run(
    b.recipient_name ?? ty.recipient_name,
    b.amount_or_gift ?? ty.amount_or_gift,
    b.occasion ?? ty.occasion,
    b.remind_date ?? ty.remind_date,
    nextStatus,
    b.notes ?? ty.notes,
    ty.id
  );
  res.json({ thankYou: db.prepare('SELECT * FROM thank_you_reminders WHERE id = ?').get(ty.id) });
});

router.delete('/:id/thank-you/:tyId', (req, res) => {
  const authCheck = getAuthorizedEvent(Number(req.params.id), req.user);
  if (authCheck.error) return res.status(authCheck.status).json({ error: authCheck.error });
  db.prepare('DELETE FROM thank_you_reminders WHERE id = ? AND event_id = ?').run(Number(req.params.tyId), authCheck.event.id);
  res.json({ ok: true });
});

export default router;
