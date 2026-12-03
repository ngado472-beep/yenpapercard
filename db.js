import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.resolve(__dirname, '../data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.join(dataDir, 'yen.sqlite');
export const db = new DatabaseSync(dbPath);

db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');

export function initSchema() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      phone TEXT DEFAULT '',
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL CHECK(role IN ('admin', 'host')),
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS templates (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      style TEXT NOT NULL,
      price INTEGER NOT NULL,
      description TEXT NOT NULL,
      bg_color TEXT NOT NULL,
      accent_color TEXT NOT NULL,
      text_color TEXT NOT NULL,
      secondary_color TEXT NOT NULL,
      font_heading TEXT NOT NULL,
      font_body TEXT NOT NULL,
      motif TEXT NOT NULL,
      default_message TEXT NOT NULL,
      is_featured INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS designs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      template_id INTEGER REFERENCES templates(id) ON DELETE SET NULL,
      package_type TEXT NOT NULL,
      title TEXT NOT NULL,
      bride_name TEXT DEFAULT '',
      groom_name TEXT DEFAULT '',
      host_name TEXT DEFAULT '',
      event_date TEXT DEFAULT '',
      event_time TEXT DEFAULT '',
      venue_name TEXT DEFAULT '',
      venue_address TEXT DEFAULT '',
      maps_url TEXT DEFAULT '',
      invitation_text TEXT DEFAULT '',
      custom_image_data TEXT DEFAULT '',
      primary_color TEXT NOT NULL,
      bg_color TEXT NOT NULL,
      font_heading TEXT NOT NULL,
      personalized_guests_json TEXT DEFAULT '[]',
      customer_name TEXT DEFAULT '',
      customer_phone TEXT DEFAULT '',
      customer_email TEXT DEFAULT '',
      referral_code TEXT DEFAULT '',
      status TEXT NOT NULL DEFAULT 'saved',
      total_price INTEGER NOT NULL DEFAULT 0,
      is_demo INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      owner_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      event_type TEXT NOT NULL DEFAULT 'Thiệp cưới',
      package_tier TEXT NOT NULL DEFAULT 'premium',
      template_id INTEGER REFERENCES templates(id) ON DELETE SET NULL,
      bride_name TEXT DEFAULT '',
      groom_name TEXT DEFAULT '',
      event_date TEXT NOT NULL,
      event_time TEXT NOT NULL,
      venue_name TEXT NOT NULL,
      venue_address TEXT NOT NULL,
      maps_url TEXT DEFAULT '',
      schedule_json TEXT NOT NULL DEFAULT '[]',
      gallery_json TEXT NOT NULL DEFAULT '[]',
      invitation_text TEXT NOT NULL,
      primary_color TEXT NOT NULL DEFAULT '#6B7F71',
      bg_color TEXT NOT NULL DEFAULT '#FBF9F5',
      font_heading TEXT NOT NULL DEFAULT 'Cormorant Garamond',
      max_per_table INTEGER NOT NULL DEFAULT 10,
      reserve_tables INTEGER NOT NULL DEFAULT 2,
      is_demo INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS guests (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      event_id INTEGER NOT NULL REFERENCES events(id) ON DELETE CASCADE,
      token TEXT NOT NULL UNIQUE,
      full_name TEXT NOT NULL,
      guest_group TEXT NOT NULL DEFAULT 'Bạn bè',
      phone TEXT DEFAULT '',
      rsvp_status TEXT NOT NULL DEFAULT 'pending' CHECK(rsvp_status IN ('pending', 'attending', 'declined')),
      attendee_count INTEGER NOT NULL DEFAULT 1,
      wish_message TEXT DEFAULT '',
      notes TEXT DEFAULT '',
      rsvp_updated_at TEXT DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS reminders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      event_id INTEGER NOT NULL REFERENCES events(id) ON DELETE CASCADE,
      guest_id INTEGER REFERENCES guests(id) ON DELETE CASCADE,
      guest_name TEXT NOT NULL,
      days_before INTEGER NOT NULL CHECK(days_before IN (1, 2)),
      channel TEXT NOT NULL CHECK(channel IN ('Zalo ZNS', 'SMS', 'Email')),
      message_content TEXT NOT NULL,
      integration_status TEXT NOT NULL DEFAULT 'Chưa tích hợp API thực tế (Demo)',
      delivery_status TEXT NOT NULL DEFAULT 'Chờ gửi thủ công / Demo',
      sent_at TEXT DEFAULT '',
      guest_reply TEXT DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS gifts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      event_id INTEGER NOT NULL REFERENCES events(id) ON DELETE CASCADE,
      guest_name TEXT NOT NULL,
      relationship TEXT NOT NULL DEFAULT 'Bạn bè',
      amount INTEGER NOT NULL DEFAULT 0,
      gift_item TEXT DEFAULT '',
      notes TEXT DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS thank_you_reminders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      event_id INTEGER NOT NULL REFERENCES events(id) ON DELETE CASCADE,
      gift_id INTEGER REFERENCES gifts(id) ON DELETE SET NULL,
      recipient_name TEXT NOT NULL,
      amount_or_gift TEXT NOT NULL,
      occasion TEXT NOT NULL,
      remind_date TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending', 'completed')),
      notes TEXT DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS partner_referrals (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      partner_name TEXT NOT NULL,
      partner_type TEXT NOT NULL CHECK(partner_type IN ('Wedding Planner', 'Studio chụp ảnh cưới', 'Nhà hàng tiệc cưới')),
      contact_phone TEXT DEFAULT '',
      referral_code TEXT NOT NULL UNIQUE,
      orders_count INTEGER NOT NULL DEFAULT 0,
      total_revenue INTEGER NOT NULL DEFAULT 0,
      agreement_note TEXT NOT NULL DEFAULT 'Chia sẻ doanh thu theo thỏa thuận hợp tác riêng',
      is_demo INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS finance_overview (
      id INTEGER PRIMARY KEY CHECK(id = 1),
      proposed_capital INTEGER NOT NULL,
      monthly_fixed_cost INTEGER NOT NULL,
      annual_fixed_cost INTEGER NOT NULL,
      break_even_min_orders INTEGER NOT NULL,
      break_even_max_orders INTEGER NOT NULL,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS finance_products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      selling_price INTEGER NOT NULL,
      cost_price INTEGER NOT NULL,
      gross_profit INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS finance_fixed_costs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      category TEXT NOT NULL,
      monthly_amount INTEGER NOT NULL,
      note TEXT DEFAULT ''
    );

    CREATE TABLE IF NOT EXISTS finance_capital_allocation (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      category TEXT NOT NULL,
      percentage INTEGER NOT NULL,
      amount INTEGER NOT NULL
    );
  `);
}
