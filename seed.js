import { db, initSchema } from './db.js';
import { hashPassword } from './auth.js';

export function seedIfEmpty() {
  initSchema();

  const existingUsers = db.prepare('SELECT COUNT(*) AS cnt FROM users').get();
  if (existingUsers.cnt === 0) {
    const adminEmail = process.env.SEED_ADMIN_EMAIL || 'admin@yenpapercard.vn';
    const adminPass = process.env.SEED_ADMIN_PASSWORD || 'YenAdmin@2026';
    const hostEmail = process.env.SEED_HOST_EMAIL || 'minhanh.hoangnam@yenpapercard.vn';
    const hostPass = process.env.SEED_HOST_PASSWORD || 'YenHost@2026';

    const insertUser = db.prepare(
      'INSERT INTO users (name, email, phone, password_hash, role) VALUES (?, ?, ?, ?, ?)'
    );
    insertUser.run('Quản trị viên YÊN', adminEmail, '0985062006', hashPassword(adminPass), 'admin');
    insertUser.run('Minh Anh & Hoàng Nam (Mẫu)', hostEmail, '0912345678', hashPassword(hostPass), 'host');
  }

  const existingTemplates = db.prepare('SELECT COUNT(*) AS cnt FROM templates').get();
  if (existingTemplates.cnt === 0) {
    const templates = [
      {
        slug: 'sage-whisper-minimalist',
        name: 'Thanh Âm Xanh Sage',
        category: 'Thiệp cưới',
        style: 'Minimalist',
        price: 149000,
        description: 'Thiết kế tối giản với sắc xanh sage dịu mắt, khung viền mảnh thanh lịch trên nền giấy mỹ thuật trắng kem.',
        bg_color: '#FBF9F5',
        accent_color: '#6F8273',
        text_color: '#2F3A32',
        secondary_color: '#E7ECE8',
        font_heading: 'Cormorant Garamond',
        font_body: 'Be Vietnam Pro',
        motif: 'sage-arch',
        default_message: 'Trân trọng kính mời Quý khách đến chung vui trong ngày trọng đại của chúng tôi.',
        is_featured: 1,
      },
      {
        slug: 'blush-peony-floral',
        name: 'Mẫu Đơn Hồng Phấn',
        category: 'Thiệp cưới',
        style: 'Floral',
        price: 249000,
        description: 'Họa tiết hoa mẫu đơn hồng pastel vẽ tay tinh tế, mang lại cảm giác ngọt ngào, lãng mạn và sang trọng.',
        bg_color: '#FDF8F7',
        accent_color: '#C78A88',
        text_color: '#463333',
        secondary_color: '#F5E4E2',
        font_heading: 'Playfair Display',
        font_body: 'Be Vietnam Pro',
        motif: 'peony-wreath',
        default_message: 'Sự hiện diện của bạn là món quà trân quý nhất trong ngày hạnh phúc của đôi mình.',
        is_featured: 1,
      },
      {
        slug: 'champagne-gold-luxury',
        name: 'Ánh Kim Hoàng Hôn',
        category: 'Thiệp cưới',
        style: 'Luxury',
        price: 249000,
        description: 'Tông be champagne phối ánh nhũ vàng tinh tế, đường nét cân xứng chuẩn phong cách tiệc cưới khách sạn 5 sao.',
        bg_color: '#F8F4EC',
        accent_color: '#9C7E4E',
        text_color: '#342B1E',
        secondary_color: '#EDE4D3',
        font_heading: 'Cormorant Garamond',
        font_body: 'Be Vietnam Pro',
        motif: 'luxury-crest',
        default_message: 'Hân hạnh đón tiếp Quý vị đến dự buổi tiệc thân mật chúc phúc cho hai gia đình.',
        is_featured: 1,
      },
      {
        slug: 'olive-linen-vintage',
        name: 'Dấu Ấn Giấy Dó',
        category: 'Thiệp cưới',
        style: 'Vintage',
        price: 149000,
        description: 'Cảm hứng từ giấy mỹ thuật cổ điển kết hợp dấu sáp niêm phong và nét chữ thư pháp phương Tây mềm mại.',
        bg_color: '#F5F0E6',
        accent_color: '#7A6C56',
        text_color: '#383026',
        secondary_color: '#E6DDD0',
        font_heading: 'Playfair Display',
        font_body: 'Be Vietnam Pro',
        motif: 'wax-seal',
        default_message: 'Kính mời người thân yêu cùng nâng ly và lưu giữ ký ức đẹp trong ngày thành hôn.',
        is_featured: 1,
      },
      {
        slug: 'morning-mist-pastel',
        name: 'Sương Mai Pastel',
        category: 'Thiệp cưới',
        style: 'Pastel',
        price: 249000,
        description: 'Sự hòa quyện giữa xanh bơ nhạt và hồng phấn nhẹ, bố cục thoáng đãng phù hợp tiệc cưới sân vườn.',
        bg_color: '#FAF7F4',
        accent_color: '#889E8B',
        text_color: '#333C35',
        secondary_color: '#F2DCE0',
        font_heading: 'Cormorant Garamond',
        font_body: 'Be Vietnam Pro',
        motif: 'botanical-frame',
        default_message: 'Mời bạn đến khu vườn nhỏ của chúng mình để cùng sẻ chia khoảnh khắc về chung một nhà.',
        is_featured: 1,
      },
      {
        slug: 'velvet-rose-birthday',
        name: 'Vườn Hồng Tuổi Mới',
        category: 'Thiệp sinh nhật',
        style: 'Pastel',
        price: 149000,
        description: 'Thiệp sinh nhật tông hồng phấn dịu nhẹ, phù hợp tiệc sinh nhật ấm cúng cho người thân và bé yêu.',
        bg_color: '#FDF7F8',
        accent_color: '#C98592',
        text_color: '#422B30',
        secondary_color: '#F6E2E6',
        font_heading: 'Playfair Display',
        font_body: 'Be Vietnam Pro',
        motif: 'pastel-ribbon',
        default_message: 'Hãy đến chung vui và thổi nến mừng tuổi mới cùng mình nhé!',
        is_featured: 1,
      },
      {
        slug: 'clean-cream-birthday',
        name: 'Kem Sữa Tinh Khôi',
        category: 'Thiệp sinh nhật',
        style: 'Minimalist',
        price: 149000,
        description: 'Đơn giản nhưng tinh tế với nền kem ấm áp và kiểu chữ hiện đại, dành cho tiệc sinh nhật thân mật.',
        bg_color: '#FBF9F5',
        accent_color: '#6C7A6E',
        text_color: '#2B312C',
        secondary_color: '#EBE7DF',
        font_heading: 'Cormorant Garamond',
        font_body: 'Be Vietnam Pro',
        motif: 'sage-arch',
        default_message: 'Một buổi tối nhẹ nhàng bên những người thương mến nhất nhân dịp sinh nhật.',
        is_featured: 0,
      },
      {
        slug: 'botanical-bloom-birthday',
        name: 'Hoa Thảo Mộc',
        category: 'Thiệp sinh nhật',
        style: 'Floral',
        price: 249000,
        description: 'Nhành hoa đồng nội dịu dàng ôm trọn lời mời sinh nhật, dễ đọc và thân thiện trên mọi màn hình.',
        bg_color: '#F9FAF7',
        accent_color: '#6E856B',
        text_color: '#2E362D',
        secondary_color: '#E5ECE3',
        font_heading: 'Playfair Display',
        font_body: 'Be Vietnam Pro',
        motif: 'peony-wreath',
        default_message: 'Rất mong được đón bạn đến chung vui trong buổi tiệc sinh nhật đầy tiếng cười.',
        is_featured: 0,
      },
      {
        slug: 'golden-anniversary',
        name: 'Hành Trình Mười Năm',
        category: 'Thiệp kỷ niệm',
        style: 'Luxury',
        price: 249000,
        description: 'Thiết kế trang nhã kỷ niệm ngày cưới, kỷ niệm tình yêu hoặc họp mặt gia đình với khung viền ánh kim.',
        bg_color: '#FBF8F1',
        accent_color: '#9F804B',
        text_color: '#342A1C',
        secondary_color: '#EFE6D5',
        font_heading: 'Cormorant Garamond',
        font_body: 'Be Vietnam Pro',
        motif: 'luxury-crest',
        default_message: 'Cùng nhìn lại chặng đường đã qua và nâng ly cho những năm tháng tiếp theo.',
        is_featured: 0,
      },
      {
        slug: 'nostalgia-sepia-anniversary',
        name: 'Hoài Niệm Mùa Thu',
        category: 'Thiệp kỷ niệm',
        style: 'Vintage',
        price: 149000,
        description: 'Tông màu be ấm áp gợi nhớ những bức thư tay xưa, phù hợp lễ kỷ niệm ngày cưới của bố mẹ.',
        bg_color: '#F6EFE6',
        accent_color: '#826A53',
        text_color: '#382C21',
        secondary_color: '#E8DAC9',
        font_heading: 'Playfair Display',
        font_body: 'Be Vietnam Pro',
        motif: 'wax-seal',
        default_message: 'Trân trọng kính mời gia đình và bạn bè đến dự tiệc kỷ niệm ấm áp của chúng tôi.',
        is_featured: 0,
      },
      {
        slug: 'sage-ribbon-opening',
        name: 'Khởi Đầu Thịnh Vượng',
        category: 'Thiệp khai trương',
        style: 'Minimalist',
        price: 249000,
        description: 'Thiệp mời khai trương showroom, spa, tiệm bánh hoặc văn phòng với phong cách sang trọng, hiện đại.',
        bg_color: '#F9FAF8',
        accent_color: '#5C7463',
        text_color: '#253129',
        secondary_color: '#E1EAE3',
        font_heading: 'Cormorant Garamond',
        font_body: 'Be Vietnam Pro',
        motif: 'botanical-frame',
        default_message: 'Hân hạnh đón tiếp Quý đối tác và bạn bè đến tham dự lễ khai trương của chúng tôi.',
        is_featured: 0,
      },
      {
        slug: 'silk-emerald-opening',
        name: 'Lụa Ngọc Khai Trương',
        category: 'Thiệp khai trương',
        style: 'Luxury',
        price: 249000,
        description: 'Kết hợp sắc xanh ngọc trầm và viền đồng thanh mảnh, tạo ấn tượng chuyên nghiệp với khách mời VIP.',
        bg_color: '#F7F8F5',
        accent_color: '#4E6B5A',
        text_color: '#202D25',
        secondary_color: '#DDE5DF',
        font_heading: 'Playfair Display',
        font_body: 'Be Vietnam Pro',
        motif: 'luxury-crest',
        default_message: 'Sự hiện diện của Quý vị là niềm vinh hạnh lớn lao trong ngày ra mắt thương hiệu.',
        is_featured: 0,
      },
      {
        slug: 'pastel-gala-event',
        name: 'Dạ Tiệc Mùa Xuân',
        category: 'Thiệp sự kiện',
        style: 'Pastel',
        price: 249000,
        description: 'Phù hợp tiệc tri ân khách hàng, workshop nghệ thuật hoặc buổi ra mắt sản phẩm nhẹ nhàng tinh tế.',
        bg_color: '#FCF8F7',
        accent_color: '#B57B84',
        text_color: '#3B282B',
        secondary_color: '#F3E3E5',
        font_heading: 'Cormorant Garamond',
        font_body: 'Be Vietnam Pro',
        motif: 'pastel-ribbon',
        default_message: 'Trân trọng kính mời Quý khách tham dự sự kiện đặc biệt cùng không gian nghệ thuật.',
        is_featured: 0,
      },
      {
        slug: 'flora-workshop-event',
        name: 'Vườn Hoa Nghệ Thuật',
        category: 'Thiệp sự kiện',
        style: 'Floral',
        price: 149000,
        description: 'Thiết kế tươi tắn dành cho workshop cắm hoa, trà chiều hoặc gặp mặt cộng đồng.',
        bg_color: '#FAFBF7',
        accent_color: '#738A74',
        text_color: '#2C372D',
        secondary_color: '#E5EDE5',
        font_heading: 'Playfair Display',
        font_body: 'Be Vietnam Pro',
        motif: 'peony-wreath',
        default_message: 'Hẹn gặp bạn tại buổi trải nghiệm đầy cảm hứng cuối tuần này.',
        is_featured: 0,
      },
      {
        slug: 'ivory-atelier-event',
        name: 'Atelier Trắng Ngà',
        category: 'Thiệp sự kiện',
        style: 'Minimalist',
        price: 149000,
        description: 'Bố cục editorial lấy cảm hứng từ tạp chí nghệ thuật, tôn vinh nội dung lịch trình và điểm nhấn sự kiện.',
        bg_color: '#FBF9F5',
        accent_color: '#6A655C',
        text_color: '#2B2824',
        secondary_color: '#ECE7DF',
        font_heading: 'Cormorant Garamond',
        font_body: 'Be Vietnam Pro',
        motif: 'sage-arch',
        default_message: 'Kính mời Quý khách tham dự buổi gặp gỡ thân mật và kết nối.',
        is_featured: 0,
      },
    ];

    const insertTpl = db.prepare(`
      INSERT INTO templates (
        slug, name, category, style, price, description,
        bg_color, accent_color, text_color, secondary_color,
        font_heading, font_body, motif, default_message, is_featured
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const t of templates) {
      insertTpl.run(
        t.slug, t.name, t.category, t.style, t.price, t.description,
        t.bg_color, t.accent_color, t.text_color, t.secondary_color,
        t.font_heading, t.font_body, t.motif, t.default_message, t.is_featured
      );
    }
  }

  const existingEvents = db.prepare('SELECT COUNT(*) AS cnt FROM events').get();
  if (existingEvents.cnt === 0) {
    const host = db.prepare("SELECT id FROM users WHERE role = 'host' LIMIT 1").get();
    const firstTpl = db.prepare('SELECT id FROM templates LIMIT 1').get();
    if (host) {
      const schedule = [
        { time: '17:30', activity: 'Đón khách & chụp ảnh lưu niệm tại sảnh hoa' },
        { time: '18:30', activity: 'Nghi lễ thành hôn & nâng ly chúc phúc' },
        { time: '19:15', activity: 'Khai tiệc thân mật & giao lưu âm nhạc Acoustic' },
        { time: '20:45', activity: 'Tung hoa cưới & gửi lời cảm ơn' },
      ];
      const gallery = [
        'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=900&q=80',
      ];
      const eventRes = db.prepare(`
        INSERT INTO events (
          owner_id, slug, title, event_type, package_tier, template_id,
          bride_name, groom_name, event_date, event_time, venue_name, venue_address,
          maps_url, schedule_json, gallery_json, invitation_text,
          primary_color, bg_color, font_heading, max_per_table, reserve_tables, is_demo
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        host.id,
        'minh-anh-hoang-nam',
        'Lễ Thành Hôn Minh Anh & Hoàng Nam',
        'Thiệp cưới',
        'premium',
        firstTpl?.id || 1,
        'Nguyễn Minh Anh',
        'Trần Hoàng Nam',
        '2026-12-20',
        '18:00',
        'Sảnh Thảo Mộc — White Palace Hoàng Văn Thụ',
        '194 Hoàng Văn Thụ, Phường 9, Phú Nhuận, TP. Hồ Chí Minh',
        'https://maps.google.com/?q=194+Hoang+Van+Thu+Phu+Nhuan+TP+HCM',
        JSON.stringify(schedule),
        JSON.stringify(gallery),
        'Sau hành trình 4 năm đồng hành, chúng mình trân trọng kính mời Quý khách đến chung vui và chúc phúc cho ngày về chung một nhà.',
        '#6F8273',
        '#FBF9F5',
        'Cormorant Garamond',
        10,
        2,
        1
      );
      const eventId = Number(eventRes.lastInsertRowid);

      const sampleGuests = [
        { token: 'ma-hn-01', full_name: 'Cô Nguyễn Thị Lan', guest_group: 'Nhà gái', phone: '0903111222', rsvp_status: 'attending', attendee_count: 2, wish_message: 'Chúc hai cháu trăm năm hạnh phúc!', notes: 'Bàn gia đình gần sân khấu' },
        { token: 'ma-hn-02', full_name: 'Chú Trần Văn Bình', guest_group: 'Nhà trai', phone: '0903222333', rsvp_status: 'attending', attendee_count: 3, wish_message: 'Chúc mừng hai gia đình!', notes: 'Có trẻ nhỏ đi cùng' },
        { token: 'ma-hn-03', full_name: 'Lê Thu Hà', guest_group: 'Bạn bè', phone: '0918444555', rsvp_status: 'attending', attendee_count: 2, wish_message: 'Mãi hạnh phúc nha Minh Anh ơi!', notes: 'Ăn chay' },
        { token: 'ma-hn-04', full_name: 'Phạm Quốc Huy', guest_group: 'Đồng nghiệp', phone: '0987666777', rsvp_status: 'attending', attendee_count: 1, wish_message: 'Chúc mừng anh Nam và chị Minh Anh!', notes: '' },
        { token: 'ma-hn-05', full_name: 'Đặng Bảo Ngọc', guest_group: 'Bạn bè', phone: '0932888999', rsvp_status: 'pending', attendee_count: 1, wish_message: '', notes: 'Chưa phản hồi lần 1' },
        { token: 'ma-hn-06', full_name: 'Bác Hoàng Minh Đức', guest_group: 'VIP', phone: '0908123456', rsvp_status: 'attending', attendee_count: 2, wish_message: 'Chúc hai cháu viên mãn.', notes: 'Bàn VIP 01' },
        { token: 'ma-hn-07', full_name: 'Vũ Thảo Vy', guest_group: 'Đồng nghiệp', phone: '0977234567', rsvp_status: 'declined', attendee_count: 0, wish_message: 'Tiếc quá hôm đó mình đi công tác, chúc hai bạn thật hạnh phúc nhé!', notes: 'Gửi quà trước' },
        { token: 'ma-hn-08', full_name: 'Nguyễn Khánh Linh', guest_group: 'Bạn bè', phone: '0912987654', rsvp_status: 'attending', attendee_count: 2, wish_message: 'Hẹn gặp ở White Palace nhé!', notes: '' },
        { token: 'ma-hn-09', full_name: 'Trần Gia Bảo', guest_group: 'Nhà trai', phone: '0909345678', rsvp_status: 'pending', attendee_count: 2, wish_message: '', notes: 'Cần gọi xác nhận trước 2 ngày' },
        { token: 'ma-hn-10', full_name: 'Chị Mai Phương Thảo', guest_group: 'VIP', phone: '0902456789', rsvp_status: 'attending', attendee_count: 2, wish_message: 'Thiệp đẹp và tinh tế lắm!', notes: '' },
        { token: 'ma-hn-11', full_name: 'Bùi Anh Tuấn', guest_group: 'Đồng nghiệp', phone: '0945678123', rsvp_status: 'pending', attendee_count: 1, wish_message: '', notes: '' },
        { token: 'ma-hn-12', full_name: 'Dì Phạm Thị Hoa', guest_group: 'Nhà gái', phone: '0913555888', rsvp_status: 'attending', attendee_count: 4, wish_message: 'Cả nhà dì sẽ có mặt sớm.', notes: 'Đi từ Biên Hòa lên' },
      ];

      const insertGuest = db.prepare(`
        INSERT INTO guests (
          event_id, token, full_name, guest_group, phone,
          rsvp_status, attendee_count, wish_message, notes, rsvp_updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);
      for (const g of sampleGuests) {
        insertGuest.run(
          eventId, g.token, g.full_name, g.guest_group, g.phone,
          g.rsvp_status, g.attendee_count, g.wish_message, g.notes,
          g.rsvp_status === 'pending' ? '' : '2026-12-01 10:30:00'
        );
      }

      const pendingGuest = db.prepare("SELECT id, full_name FROM guests WHERE event_id = ? AND rsvp_status = 'pending' LIMIT 1").get(eventId);
      const attendingGuest = db.prepare("SELECT id, full_name FROM guests WHERE event_id = ? AND rsvp_status = 'attending' LIMIT 1").get(eventId);

      db.prepare(`
        INSERT INTO reminders (event_id, guest_id, guest_name, days_before, channel, message_content, integration_status, delivery_status, sent_at, guest_reply)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        eventId,
        pendingGuest?.id || null,
        pendingGuest?.full_name || 'Đặng Bảo Ngọc',
        2,
        'Zalo ZNS',
        'YÊN Paper & Card kính nhắc: Lễ Thành Hôn Minh Anh & Hoàng Nam diễn ra vào 18:00 ngày 20/12/2026 tại White Palace. Anh/Chị vui lòng xác nhận tham dự giúp gia đình nhé.',
        'Chưa tích hợp API Zalo ZNS thực tế (Giao diện Demo)',
        'Bản nháp Demo — Chưa gửi tự động',
        '',
        'Chưa có phản hồi qua API'
      );

      db.prepare(`
        INSERT INTO reminders (event_id, guest_id, guest_name, days_before, channel, message_content, integration_status, delivery_status, sent_at, guest_reply)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        eventId,
        attendingGuest?.id || null,
        attendingGuest?.full_name || 'Cô Nguyễn Thị Lan',
        1,
        'SMS',
        'Nhắc lịch ngày mai 20/12 lúc 18:00 tại Sảnh Thảo Mộc, White Palace 194 Hoàng Văn Thụ. Hân hạnh đón tiếp!',
        'Chưa tích hợp API SMS thực tế (Giao diện Demo)',
        'Bản nháp Demo — Chưa gửi tự động',
        '',
        'Chưa có phản hồi qua API'
      );

      const sampleGifts = [
        { guest_name: 'Cô Nguyễn Thị Lan', relationship: 'Nhà gái', amount: 5000000, gift_item: '1 chỉ vàng 9999', notes: 'Mừng cưới cháu gái' },
        { guest_name: 'Bác Hoàng Minh Đức', relationship: 'VIP', amount: 3000000, gift_item: '', notes: 'Chúc phúc hai cháu' },
        { guest_name: 'Lê Thu Hà', relationship: 'Bạn bè', amount: 1000000, gift_item: 'Bộ ấm trà gốm Bát Tràng', notes: 'Bạn đại học' },
        { guest_name: 'Vũ Thảo Vy', relationship: 'Đồng nghiệp', amount: 1000000, gift_item: '', notes: 'Chuyển khoản trước ngày cưới' },
        { guest_name: 'Dì Phạm Thị Hoa', relationship: 'Nhà gái', amount: 2000000, gift_item: 'Bộ chăn ga lụa', notes: '' },
      ];
      const insertGift = db.prepare(`
        INSERT INTO gifts (event_id, guest_name, relationship, amount, gift_item, notes)
        VALUES (?, ?, ?, ?, ?, ?)
      `);
      for (const gf of sampleGifts) {
        const res = insertGift.run(eventId, gf.guest_name, gf.relationship, gf.amount, gf.gift_item, gf.notes);
        if (gf.guest_name === 'Vũ Thảo Vy' || gf.guest_name === 'Bác Hoàng Minh Đức') {
          db.prepare(`
            INSERT INTO thank_you_reminders (event_id, gift_id, recipient_name, amount_or_gift, occasion, remind_date, status, notes)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
          `).run(
            eventId,
            Number(res.lastInsertRowid),
            gf.guest_name,
            `${gf.amount.toLocaleString('vi-VN')} VNĐ`,
            gf.guest_name === 'Vũ Thảo Vy' ? 'Đám cưới chị Thảo Vy (dự kiến tháng 3/2027)' : 'Tiệc tân gia / Lễ mừng thọ',
            '2027-01-15',
            'pending',
            'Ghi chú đáp lễ chu đáo'
          );
        }
      }
    }
  }

  const existingPartners = db.prepare('SELECT COUNT(*) AS cnt FROM partner_referrals').get();
  if (existingPartners.cnt === 0) {
    const insertPartner = db.prepare(`
      INSERT INTO partner_referrals (partner_name, partner_type, contact_phone, referral_code, orders_count, total_revenue, agreement_note, is_demo)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    insertPartner.run('Mộc Miên Wedding Planner', 'Wedding Planner', '0909112233', 'MOCMIEN-YEN', 14, 11850000, 'Chia sẻ doanh thu theo thỏa thuận hợp tác riêng (chưa cố định %)', 1);
    insertPartner.run('Nắng Studio Bridal', 'Studio chụp ảnh cưới', '0918776655', 'NANGSTUDIO-YEN', 9, 6420000, 'Chia sẻ doanh thu theo thỏa thuận hợp tác riêng (chưa cố định %)', 1);
    insertPartner.run('Thảo Điền Garden Banquet', 'Nhà hàng tiệc cưới', '0933445566', 'THAODIEN-YEN', 11, 9380000, 'Chia sẻ doanh thu theo thỏa thuận hợp tác riêng (chưa cố định %)', 1);
  }

  const existingDesigns = db.prepare('SELECT COUNT(*) AS cnt FROM designs').get();
  if (existingDesigns.cnt === 0) {
    db.prepare(`
      INSERT INTO designs (
        user_id, template_id, package_type, title, bride_name, groom_name,
        event_date, event_time, venue_name, venue_address, invitation_text,
        primary_color, bg_color, font_heading, customer_name, customer_phone,
        customer_email, referral_code, status, total_price, is_demo
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
    `).run(
      null, 1, 'Combo Cao cấp', 'Thiệp cưới Minh Anh & Hoàng Nam',
      'Nguyễn Minh Anh', 'Trần Hoàng Nam', '2026-12-20', '18:00',
      'White Palace Hoàng Văn Thụ', '194 Hoàng Văn Thụ, Phú Nhuận, TP.HCM',
      'Trân trọng kính mời Quý khách đến chung vui cùng hai gia đình.',
      '#6F8273', '#FBF9F5', 'Cormorant Garamond', 'Nguyễn Minh Anh', '0912345678',
      'minhanh.hoangnam@yenpapercard.vn', 'MOCMIEN-YEN', 'confirmed', 999000
    );
  }

  // Exact Part H Financial Data (Do NOT alter figures)
  const existingOverview = db.prepare('SELECT COUNT(*) AS cnt FROM finance_overview').get();
  if (existingOverview.cnt === 0) {
    db.prepare(`
      INSERT INTO finance_overview (id, proposed_capital, monthly_fixed_cost, annual_fixed_cost, break_even_min_orders, break_even_max_orders)
      VALUES (1, 50000000, 4305150, 51661800, 22, 25)
    `).run();
  }

  const existingProducts = db.prepare('SELECT COUNT(*) AS cnt FROM finance_products').get();
  if (existingProducts.cnt === 0) {
    const products = [
      ['Thiệp số Cơ bản', 149000, 25000, 124000],
      ['Thiệp số Cao cấp', 249000, 55000, 194000],
      ['Thiệp in Cơ bản (100 thiệp)', 500000, 390000, 110000],
      ['Thiệp in Cao cấp (100 thiệp)', 850000, 580000, 270000],
      ['Combo Cơ bản', 599000, 420000, 179000],
      ['Combo Cao cấp', 999000, 620000, 379000],
    ];
    const stmt = db.prepare('INSERT INTO finance_products (name, selling_price, cost_price, gross_profit) VALUES (?, ?, ?, ?)');
    for (const p of products) stmt.run(...p);
  }

  const existingFixed = db.prepare('SELECT COUNT(*) AS cnt FROM finance_fixed_costs').get();
  if (existingFixed.cnt === 0) {
    const costs = [
      ['Tên miền', 35150, 'Gia hạn tên miền thương hiệu (.vn / .com)'],
      ['Hosting', 220000, 'Máy chủ web-app & cơ sở dữ liệu'],
      ['Canva Pro', 150000, 'Công cụ thiết kế tài nguyên đồ họa'],
      ['Marketing', 1500000, 'Nội dung truyền thông & quảng cáo nền'],
      ['Internet', 300000, 'Đường truyền vận hành & hỗ trợ khách'],
      ['Nhân sự', 1800000, 'Vận hành & chăm sóc khách hàng'],
      ['Hành chính', 300000, 'Văn phòng phẩm & chi phí quản lý'],
    ];
    const stmt = db.prepare('INSERT INTO finance_fixed_costs (category, monthly_amount, note) VALUES (?, ?, ?)');
    for (const c of costs) stmt.run(...c);
  }

  const existingCap = db.prepare('SELECT COUNT(*) AS cnt FROM finance_capital_allocation').get();
  if (existingCap.cnt === 0) {
    const caps = [
      ['Marketing & Ads', 40, 20000000],
      ['Công nghệ & Hosting', 30, 15000000],
      ['Nhân sự & Vận hành', 20, 10000000],
      ['Dự phòng', 10, 5000000],
    ];
    const stmt = db.prepare('INSERT INTO finance_capital_allocation (category, percentage, amount) VALUES (?, ?, ?)');
    for (const c of caps) stmt.run(...c);
  }
}

if (process.argv[1] && process.argv[1].endsWith('seed.js')) {
  seedIfEmpty();
  console.log('YÊN Paper & Card database seeded successfully.');
}
