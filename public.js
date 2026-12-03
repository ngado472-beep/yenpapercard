import express from 'express';
import crypto from 'node:crypto';
import { db } from '../db.js';
import { requireAuth } from '../auth.js';

const router = express.Router();

const PACKAGE_PRICES = {
  'Thiệp số Cơ bản': 149000,
  'Thiệp số Cao cấp': 249000,
  'Thiệp in Cơ bản (100 thiệp)': 500000,
  'Thiệp in Cao cấp (100 thiệp)': 850000,
  'Combo Cơ bản': 599000,
  'Combo Cao cấp': 999000,
};

function makeSlug(text) {
  const base = String(text || 'su-kien-yen')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'su-kien';
  return `${base}-${crypto.randomBytes(2).toString('hex')}`;
}

router.get('/templates', (req, res) => {
  const { category, style, q } = req.query;
  let sql = 'SELECT * FROM templates WHERE 1=1';
  const params = [];

  if (category && category !== 'Tất cả') {
    sql += ' AND category = ?';
    params.push(category);
  }
  if (style && style !== 'Tất cả') {
    sql += ' AND style = ?';
    params.push(style);
  }
  if (q && String(q).trim()) {
    sql += ' AND (name LIKE ? OR description LIKE ? OR category LIKE ? OR style LIKE ?)';
    const like = `%${String(q).trim()}%`;
    params.push(like, like, like, like);
  }
  sql += ' ORDER BY is_featured DESC, id ASC';
  const rows = db.prepare(sql).all(...params);
  res.json({ templates: rows });
});

router.get('/templates/:slug', (req, res) => {
  const row = db.prepare('SELECT * FROM templates WHERE slug = ?').get(req.params.slug);
  if (!row) return res.status(404).json({ error: 'Không tìm thấy mẫu thiệp.' });
  res.json({ template: row });
});

router.get('/designs/my', requireAuth, (req, res) => {
  const rows = db.prepare('SELECT * FROM designs WHERE user_id = ? ORDER BY created_at DESC').all(req.user.id);
  res.json({ designs: rows });
});

router.post('/designs', (req, res) => {
  const body = req.body || {};
  const packageType = body.package_type || 'Thiệp số Cao cấp';
  const totalPrice = PACKAGE_PRICES[packageType] ?? Number(body.total_price || 249000);
  const status = body.status === 'ordered' ? 'ordered' : 'saved';
  const guestsList = Array.isArray(body.personalized_guests) ? body.personalized_guests : [];

  const result = db.prepare(`
    INSERT INTO designs (
      user_id, template_id, package_type, title, bride_name, groom_name, host_name,
      event_date, event_time, venue_name, venue_address, maps_url, invitation_text,
      custom_image_data, primary_color, bg_color, font_heading, personalized_guests_json,
      customer_name, customer_phone, customer_email, referral_code, status, total_price, is_demo
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)
  `).run(
    req.user?.id || null,
    body.template_id || null,
    packageType,
    String(body.title || 'Thiệp YÊN Thiết Kế Riêng').trim(),
    String(body.bride_name || '').trim(),
    String(body.groom_name || '').trim(),
    String(body.host_name || '').trim(),
    String(body.event_date || '').trim(),
    String(body.event_time || '').trim(),
    String(body.venue_name || '').trim(),
    String(body.venue_address || '').trim(),
    String(body.maps_url || '').trim(),
    String(body.invitation_text || '').trim(),
    String(body.custom_image_data || ''),
    String(body.primary_color || '#6F8273'),
    String(body.bg_color || '#FBF9F5'),
    String(body.font_heading || 'Cormorant Garamond'),
    JSON.stringify(guestsList),
    String(body.customer_name || '').trim(),
    String(body.customer_phone || '').trim(),
    String(body.customer_email || '').trim(),
    String(body.referral_code || '').trim().toUpperCase(),
    status,
    totalPrice
  );

  // If an order includes a valid partner referral code, record order stat
  const refCode = String(body.referral_code || '').trim().toUpperCase();
  if (status === 'ordered' && refCode) {
    const partner = db.prepare('SELECT id FROM partner_referrals WHERE referral_code = ?').get(refCode);
    if (partner) {
      db.prepare('UPDATE partner_referrals SET orders_count = orders_count + 1, total_revenue = total_revenue + ? WHERE id = ?')
        .run(totalPrice, partner.id);
    }
  }

  // Optionally create a real live event if user is logged in and requested event creation
  let createdEvent = null;
  if (req.user && body.create_event) {
    const slug = makeSlug(body.bride_name && body.groom_name ? `${body.bride_name}-${body.groom_name}` : body.title);
    const tier = packageType.includes('Cơ bản') && !packageType.includes('Combo') ? 'basic' : 'premium';
    const evRes = db.prepare(`
      INSERT INTO events (
        owner_id, slug, title, event_type, package_tier, template_id,
        bride_name, groom_name, event_date, event_time, venue_name, venue_address,
        maps_url, schedule_json, gallery_json, invitation_text, primary_color, bg_color, font_heading, is_demo
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)
    `).run(
      req.user.id,
      slug,
      String(body.title || `Sự kiện ${body.bride_name} & ${body.groom_name}`).trim(),
      String(body.event_type || 'Thiệp cưới'),
      tier,
      body.template_id || null,
      String(body.bride_name || '').trim(),
      String(body.groom_name || '').trim(),
      String(body.event_date || '2026-12-28'),
      String(body.event_time || '18:00'),
      String(body.venue_name || 'Đang cập nhật địa điểm'),
      String(body.venue_address || ''),
      String(body.maps_url || ''),
      JSON.stringify([
        { time: body.event_time || '18:00', activity: 'Đón khách & chụp ảnh lưu niệm' },
        { time: '18:45', activity: 'Nghi lễ chính thức & khai tiệc' },
      ]),
      JSON.stringify(body.custom_image_data ? [body.custom_image_data] : []),
      String(body.invitation_text || 'Trân trọng kính mời Quý khách đến tham dự.'),
      String(body.primary_color || '#6F8273'),
      String(body.bg_color || '#FBF9F5'),
      String(body.font_heading || 'Cormorant Garamond')
    );
    const eventId = Number(evRes.lastInsertRowid);
    if (guestsList.length > 0) {
      const insertGuest = db.prepare(
        'INSERT INTO guests (event_id, token, full_name, guest_group, phone) VALUES (?, ?, ?, ?, ?)'
      );
      for (const g of guestsList) {
        if (!g?.full_name) continue;
        insertGuest.run(
          eventId,
          crypto.randomBytes(4).toString('hex'),
          String(g.full_name).trim(),
          String(g.guest_group || 'Bạn bè').trim(),
          String(g.phone || '').trim()
        );
      }
    }
    createdEvent = db.prepare('SELECT id, slug, title FROM events WHERE id = ?').get(eventId);
  }

  const saved = db.prepare('SELECT * FROM designs WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json({ design: saved, event: createdEvent });
});

function buildPublicEventPayload(event) {
  // Public wishes only (no phone numbers, no private guest list, no gift money!)
  const wishes = db.prepare(`
    SELECT full_name, wish_message, rsvp_updated_at
    FROM guests
    WHERE event_id = ? AND wish_message != '' AND rsvp_status = 'attending'
    ORDER BY rsvp_updated_at DESC
    LIMIT 12
  `).all(event.id);

  return {
    id: event.id,
    slug: event.slug,
    title: event.title,
    event_type: event.event_type,
    bride_name: event.bride_name,
    groom_name: event.groom_name,
    event_date: event.event_date,
    event_time: event.event_time,
    venue_name: event.venue_name,
    venue_address: event.venue_address,
    maps_url: event.maps_url,
    schedule: JSON.parse(event.schedule_json || '[]'),
    gallery: JSON.parse(event.gallery_json || '[]'),
    invitation_text: event.invitation_text,
    primary_color: event.primary_color,
    bg_color: event.bg_color,
    font_heading: event.font_heading,
    is_demo: Boolean(event.is_demo),
    wishes,
  };
}

router.get('/invite/:slug', (req, res) => {
  const event = db.prepare('SELECT * FROM events WHERE slug = ?').get(req.params.slug);
  if (!event) return res.status(404).json({ error: 'Không tìm thấy thiệp mời sự kiện.' });
  res.json({ event: buildPublicEventPayload(event), guest: null });
});

router.get('/invite/:slug/:token', (req, res) => {
  const event = db.prepare('SELECT * FROM events WHERE slug = ?').get(req.params.slug);
  if (!event) return res.status(404).json({ error: 'Không tìm thấy thiệp mời sự kiện.' });
  const guest = db.prepare(`
    SELECT id, token, full_name, guest_group, rsvp_status, attendee_count, wish_message, rsvp_updated_at
    FROM guests WHERE event_id = ? AND token = ?
  `).get(event.id, req.params.token);
  if (!guest) return res.status(404).json({ error: 'Liên kết khách mời không hợp lệ hoặc đã bị xóa.' });
  res.json({ event: buildPublicEventPayload(event), guest });
});

router.post('/invite/:slug/rsvp', (req, res) => {
  const event = db.prepare('SELECT * FROM events WHERE slug = ?').get(req.params.slug);
  if (!event) return res.status(404).json({ error: 'Không tìm thấy sự kiện.' });

  const { token, full_name, phone, rsvp_status, attendee_count, wish_message } = req.body || {};
  if (!['attending', 'declined'].includes(rsvp_status)) {
    return res.status(400).json({ error: 'Trạng thái xác nhận không hợp lệ.' });
  }
  const count = rsvp_status === 'declined' ? 0 : Math.max(1, Math.min(20, Number(attendee_count || 1)));
  const nowStr = new Date().toISOString().slice(0, 19).replace('T', ' ');

  let guest = null;
  if (token) {
    guest = db.prepare('SELECT * FROM guests WHERE event_id = ? AND token = ?').get(event.id, String(token));
  }
  if (!guest && full_name) {
    const cleanName = String(full_name).trim();
    const cleanPhone = String(phone || '').trim();
    if (cleanPhone) {
      guest = db.prepare('SELECT * FROM guests WHERE event_id = ? AND LOWER(full_name) = LOWER(?) AND phone = ?')
        .get(event.id, cleanName, cleanPhone);
    } else {
      guest = db.prepare('SELECT * FROM guests WHERE event_id = ? AND LOWER(full_name) = LOWER(?)')
        .get(event.id, cleanName);
    }
  }

  if (guest) {
    // Update existing record to prevent duplicate responses while allowing edits
    db.prepare(`
      UPDATE guests
      SET rsvp_status = ?, attendee_count = ?, wish_message = ?,
          phone = CASE WHEN ? != '' THEN ? ELSE phone END,
          rsvp_updated_at = ?
      WHERE id = ?
    `).run(
      rsvp_status,
      count,
      String(wish_message ?? guest.wish_message ?? '').trim(),
      String(phone || '').trim(),
      String(phone || '').trim(),
      nowStr,
      guest.id
    );
    const updated = db.prepare(`
      SELECT id, token, full_name, guest_group, rsvp_status, attendee_count, wish_message, rsvp_updated_at
      FROM guests WHERE id = ?
    `).get(guest.id);
    return res.json({ guest: updated, updated: true });
  }

  if (!full_name || !String(full_name).trim()) {
    return res.status(400).json({ error: 'Vui lòng nhập họ tên để xác nhận tham dự.' });
  }

  const newToken = crypto.randomBytes(4).toString('hex');
  const inserted = db.prepare(`
    INSERT INTO guests (
      event_id, token, full_name, guest_group, phone,
      rsvp_status, attendee_count, wish_message, rsvp_updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    event.id,
    newToken,
    String(full_name).trim(),
    'Khách mời tự đăng ký',
    String(phone || '').trim(),
    rsvp_status,
    count,
    String(wish_message || '').trim(),
    nowStr
  );

  const created = db.prepare(`
    SELECT id, token, full_name, guest_group, rsvp_status, attendee_count, wish_message, rsvp_updated_at
    FROM guests WHERE id = ?
  `).get(inserted.lastInsertRowid);

  return res.status(201).json({ guest: created, updated: false });
});

export default router;
