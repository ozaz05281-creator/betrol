// ============================================================
// بيانات تجريبية اختيارية: بتتزرع من لوحة الإدارة بس للتجربة،
// وما بتظهر للزوار إلا لو الإدارة زرعتها في قاعدة البيانات.
// كل طرمبة: الاسم، المنطقة، المدينة، الإحداثيات،
// حالة التشغيل، وحالة وسعر البنزين والجاز، وآخر تحديث.
// ============================================================

// ---------- شرائح البانر في أعلى الرئيسية ----------
// عدّل العنوان والنص والرابط من هنا بسهولة.
// icon: fuel (وقود) أو pin (موقع) أو refresh (تحديث)
// hash: الصفحة البتفتح عند الضغط على الشريحة
var HOME_BANNER_SLIDES = [
  {
    title: 'اعرف حالة الوقود قبل ما تتحرك',
    subtitle: 'شوف البنزين والجاز متوفرين وين، وبكم، قبل ما تطلع من مكانك.',
    icon: 'fuel',
    hash: '#/stations'
  },
  {
    title: 'أقرب طرمبة ليك على الخريطة',
    subtitle: 'فعّل موقعك وخلي بترولي يرتب ليك الطرمبات من الأقرب للأبعد.',
    icon: 'pin',
    hash: '#/map'
  },
  {
    title: 'حالة محدثة من صاحب الطرمبة',
    subtitle: 'التوفر والسعر بيتحدثوا من الطرمبة نفسها، عشان معلومتك تكون صاح.',
    icon: 'refresh',
    hash: '#/stations'
  }
];

var DEMO_STATIONS = [
  {
    id: 'nile', name: 'طرمبة النيل', area: 'شارع النيل', city: 'الخرطوم',
    lat: 15.6031, lng: 32.5265, demoDistanceKm: 2.5, operatingStatus: 'open',
    petrol: { status: 'available', pricePerLitre: 2800 },
    diesel: { status: 'available', pricePerLitre: 2800 },
    updatedAt: 'قبل ١٠ دقائق', hours: '٢٤ ساعة',
    services: ['غسيل سيارات', 'زيوت', 'متجر صغير', 'هواء إطارات'], ownerId: 'demo-owner'
  },
  {
    id: 'amaraat', name: 'طرمبة العمارات', area: 'العمارات شارع ١٥', city: 'الخرطوم',
    lat: 15.5856, lng: 32.5412, demoDistanceKm: 3.8, operatingStatus: 'crowded',
    petrol: { status: 'limited', pricePerLitre: 2850 },
    diesel: { status: 'available', pricePerLitre: 2750 },
    updatedAt: 'قبل ٢٥ دقيقة', hours: '٦ صباحاً – ١١ مساءً',
    services: ['زيوت', 'هواء إطارات']
  },
  {
    id: 'bahri', name: 'طرمبة بحري المركزية', area: 'المنطقة الصناعية', city: 'بحري',
    lat: 15.6412, lng: 32.5348, demoDistanceKm: 6.1, operatingStatus: 'open',
    petrol: { status: 'unavailable', pricePerLitre: 2800 },
    diesel: { status: 'available', pricePerLitre: 2700 },
    updatedAt: 'قبل ساعة', hours: '٢٤ ساعة',
    services: ['صيانة خفيفة', 'زيوت']
  },
  {
    id: 'omdurman', name: 'طرمبة أم درمان', area: 'شارع الأربعين', city: 'أم درمان',
    lat: 15.6445, lng: 32.4777, demoDistanceKm: 7.4, operatingStatus: 'open',
    petrol: { status: 'available', pricePerLitre: 2900 },
    diesel: { status: 'unconfirmed' },
    updatedAt: 'قبل ٤٠ دقيقة', hours: '٥ صباحاً – ١٢ منتصف الليل',
    services: ['متجر صغير', 'غسيل سيارات']
  },
  {
    id: 'riyadh', name: 'طرمبة الرياض', area: 'حي الرياض', city: 'الخرطوم',
    lat: 15.5622, lng: 32.5571, demoDistanceKm: 5.2, operatingStatus: 'open',
    petrol: { status: 'available', pricePerLitre: 2800 },
    diesel: { status: 'unavailable', pricePerLitre: 2750 },
    updatedAt: 'قبل ١٥ دقيقة', hours: '٢٤ ساعة',
    services: ['قهوة', 'متجر صغير', 'هواء إطارات'], ownerId: 'demo-owner'
  },
  {
    id: 'arkawit', name: 'طرمبة أركويت', area: 'أركويت مربع ٤٦', city: 'الخرطوم',
    lat: 15.5538, lng: 32.5792, demoDistanceKm: 8.9, operatingStatus: 'crowded',
    petrol: { status: 'limited', pricePerLitre: 2950 },
    diesel: { status: 'limited', pricePerLitre: 2850 },
    updatedAt: 'قبل ٥ دقائق', hours: '٦ صباحاً – ١٠ مساءً',
    services: ['زيوت']
  },
  {
    id: 'soba', name: 'طرمبة سوبا', area: 'سوبا غرب', city: 'الخرطوم',
    lat: 15.5150, lng: 32.6100, demoDistanceKm: 12.4, operatingStatus: 'open',
    petrol: { status: 'unconfirmed' },
    diesel: { status: 'unconfirmed' },
    updatedAt: 'لم يتم التحديث بعد', hours: '٦ صباحاً – ٩ مساءً',
    services: []
  },
  {
    id: 'haj-yousif', name: 'طرمبة الحاج يوسف', area: 'الحاج يوسف شارع واحد', city: 'بحري',
    lat: 15.6650, lng: 32.5700, demoDistanceKm: 9.6, operatingStatus: 'closed',
    petrol: { status: 'unavailable', pricePerLitre: 2800 },
    diesel: { status: 'unavailable', pricePerLitre: 2750 },
    updatedAt: 'قبل ٣ ساعات', hours: 'مغلقة مؤقتاً',
    services: []
  }
];

// أسماء الحالات بالعربي
var FUEL_LABELS = { petrol: 'بنزين', diesel: 'جاز / ديزل' };
var STATUS_LABELS = {
  available: 'متوفر',
  limited: 'متوفر بكمية محدودة',
  unconfirmed: 'غير مؤكد',
  unavailable: 'غير متوفر'
};
var OPERATING_LABELS = { open: 'مفتوحة', crowded: 'مفتوحة — زحمة', closed: 'مغلقة' };
// ترتيب الأولوية في العرض: متوفر، محدود، غير مؤكد، غير متوفر
var STATUS_RANK = { available: 0, limited: 1, unconfirmed: 2, unavailable: 3 };


// ============================================================
// طبقة البيانات — مربوطة بـ Supabase (REST + Auth عبر fetch)
// الإعدادات في js/config.js (رابط المشروع + المفتاح العام بس)
// ============================================================

// رابط الطرمبة: رقم أو اسم إنجليزي قصير في آخر الرابط، مثال #/owner/1
function slugifyStation(name, id) {
  var known = [
    ['طرمبة الحاج يوسف','haj-yousif'], ['الحاج يوسف','haj-yousif'],
    ['طرمبة أم درمان','omdurman'], ['أم درمان','omdurman'], ['ام درمان','omdurman'],
    ['طرمبة العمارات','amaraat'], ['العمارات','amaraat'],
    ['طرمبة بحري المركزية','bahri'], ['بحري المركزية','bahri'], ['بحري','bahri'],
    ['طرمبة أركويت','arkawit'], ['أركويت','arkawit'], ['اركويت','arkawit'],
    ['طرمبة الرياض','riyadh'], ['الرياض','riyadh'],
    ['طرمبة النيل','nile'], ['النيل','nile'],
    ['طرمبة سوبا','soba'], ['سوبا','soba'],
    ['محطة',''], ['طرمبة',''], ['المركزية','central']
  ];
  var text = String(name || '').trim();
  for (var i = 0; i < known.length; i++) {
    if (text.indexOf(known[i][0]) !== -1) {
      text = text.replace(known[i][0], ' ' + known[i][1] + ' ');
    }
  }
  var map = {'ا':'a','أ':'a','إ':'i','آ':'a','ب':'b','ت':'t','ث':'th','ج':'j','ح':'h','خ':'kh','د':'d','ذ':'z','ر':'r','ز':'z','س':'s','ش':'sh','ص':'s','ض':'d','ط':'t','ظ':'z','ع':'a','غ':'gh','ف':'f','ق':'q','ك':'k','ل':'l','م':'m','ن':'n','ه':'h','ة':'a','و':'w','ي':'y','ى':'a','ؤ':'w','ئ':'y','ء':'','٠':'0','١':'1','٢':'2','٣':'3','٤':'4','٥':'5','٦':'6','٧':'7','٨':'8','٩':'9'};
  text = text.split('').map(function (ch) { return map[ch] != null ? map[ch] : ch; }).join('');
  var slug = text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').replace(/-{2,}/g, '-');
  if (!slug) {
    var short = String(id || '').replace(/[^a-z0-9]/gi, '').slice(0, 8).toLowerCase();
    slug = 'station' + (short ? '-' + short : '');
  }
  return slug.slice(0, 60).replace(/-+$/g, '');
}

function normalizeStation(s) {
  s = s || {};
  return {
    id: s.id || '',
    name: s.name || '', area: s.area || '', city: s.city || '',
    address: s.address || s.area || '',
    lat: Number(s.lat) || 15.6, lng: Number(s.lng) || 32.53,
    demoDistanceKm: s.demoDistanceKm != null ? Number(s.demoDistanceKm) : null,
    operatingStatus: s.operatingStatus || 'open',
    petrol: { status: (s.petrol && s.petrol.status) || 'unconfirmed',
      pricePerLitre: s.petrol && s.petrol.pricePerLitre != null && s.petrol.pricePerLitre !== '' ? Number(s.petrol.pricePerLitre) : undefined },
    diesel: { status: (s.diesel && s.diesel.status) || 'unconfirmed',
      pricePerLitre: s.diesel && s.diesel.pricePerLitre != null && s.diesel.pricePerLitre !== '' ? Number(s.diesel.pricePerLitre) : undefined },
    updatedAt: s.updatedAt || 'لم يتم التحديث بعد',
    updatedAtISO: s.updatedAtISO || null,
    hours: s.hours || '', services: Array.isArray(s.services) ? s.services : [],
    phone: s.phone || '', whatsapp: s.whatsapp || '', photoUrl: s.photoUrl || '',
    featured: !!s.featured, ownerId: s.ownerId || '',
    slug: slugifyStation(s.slug || s.name, s.id)
  };
}
function relativeArabic(iso) {
  if (!iso) return 'لم يتم التحديث بعد';
  var mins = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (mins < 1) return 'الآن';
  if (mins < 60) return 'قبل ' + mins + ' دقيقة';
  var h = Math.round(mins / 60);
  if (h < 24) return 'قبل ' + h + ' ساعة';
  return 'قبل ' + Math.round(h / 24) + ' يوم';
}
function rowToStation(row) {
  var fuels = {};
  (row.fuel_status || []).forEach(function (f) { fuels[f.fuel_type] = f; });
  var latest = row.updated_at;
  (row.fuel_status || []).forEach(function (f) { if (f.updated_at > latest) latest = f.updated_at; });
  function fuel(name) {
    var f = fuels[name] || {};
    return { status: f.status || 'unconfirmed',
      pricePerLitre: f.price != null ? Number(f.price) : undefined };
  }
  return normalizeStation({
    id: row.id, name: row.name, area: row.area, city: row.city, address: row.address,
    lat: row.lat, lng: row.lng, operatingStatus: row.operating_status,
    petrol: fuel('petrol'), diesel: fuel('diesel'),
    updatedAt: relativeArabic(latest), updatedAtISO: latest,
    hours: row.hours, services: row.services, phone: row.phone,
    whatsapp: row.whatsapp, photoUrl: row.photo_url,
    featured: row.featured, ownerId: row.owner_id || '', slug: row.slug || ''
  });
}
function stationToRow(s) {
  return {
    name: s.name, area: s.area, city: s.city, address: s.address || s.area,
    lat: s.lat, lng: s.lng, phone: s.phone || '', whatsapp: s.whatsapp || '',
    hours: s.hours || '', services: s.services || [], photo_url: s.photoUrl || '',
    featured: !!s.featured, operating_status: s.operatingStatus || 'open',
    slug: s.slug || slugifyStation(s.name, s.id),
    owner_id: s.ownerId || null
  };
}

var BATROLI_SESSION_KEY = 'batroli-session';
var BatroliData = {
  getSession: function () {
    try { return JSON.parse(localStorage.getItem(BATROLI_SESSION_KEY)); } catch (e) { return null; }
  },
  setSession: function (data) {
    if (!data || !data.access_token) return null;
    var session = {
      access_token: data.access_token, refresh_token: data.refresh_token,
      expires_at: data.expires_at || Math.floor(Date.now() / 1000) + (data.expires_in || 3600),
      user: data.user || null
    };
    try { localStorage.setItem(BATROLI_SESSION_KEY, JSON.stringify(session)); } catch (e) {}
    return session;
  },
  clearSession: function () { try { localStorage.removeItem(BATROLI_SESSION_KEY); } catch (e) {} },
  refreshSession: async function () {
    var s = BatroliData.getSession();
    if (!s) return null;
    if (s.expires_at && s.expires_at * 1000 > Date.now() + 60000) return s;
    if (!s.refresh_token) { BatroliData.clearSession(); return null; }
    var res = await fetch(BATROLI_CONFIG.url + '/auth/v1/token?grant_type=refresh_token', {
      method: 'POST',
      headers: { apikey: BATROLI_CONFIG.publishableKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh_token: s.refresh_token })
    });
    if (!res.ok) { BatroliData.clearSession(); return null; }
    return BatroliData.setSession(await res.json());
  },
  request: async function (path, options) {
    options = options || {};
    var session = await BatroliData.refreshSession();
    var headers = Object.assign({
      apikey: BATROLI_CONFIG.publishableKey,
      Authorization: 'Bearer ' + (session ? session.access_token : BATROLI_CONFIG.publishableKey),
      'Content-Type': 'application/json'
    }, options.headers || {});
    var res = await fetch(BATROLI_CONFIG.url + path,
      Object.assign({}, options, { headers: headers }));
    var text = await res.text();
    var data = text ? JSON.parse(text) : null;
    if (!res.ok) {
      var msg = (data && (data.message || data.msg || data.error_description)) || ('خطأ ' + res.status);
      throw new Error(msg);
    }
    return data;
  },
  loadStations: async function () {
    var rows = await BatroliData.request(
      '/rest/v1/stations?select=*,fuel_status(*)&order=featured.desc,updated_at.desc');
    return (rows || []).map(rowToStation);
  },
  signIn: async function (email, password) {
    var res = await fetch(BATROLI_CONFIG.url + '/auth/v1/token?grant_type=password', {
      method: 'POST',
      headers: { apikey: BATROLI_CONFIG.publishableKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email, password: password })
    });
    var data = await res.json().catch(function () { return {}; });
    if (!res.ok) throw new Error(data.error_description || data.msg || 'بيانات الدخول ما صحيحة');
    return BatroliData.setSession(data);
  },
  // إنشاء حساب صاحب طرمبة — من لوحة الإدارة بس، ما في تسجيل عام.
  // مهم: ما بنحفظ الجلسة الراجعة هنا أبداً، عشان جلسة الأدمن ما تتبدل
  // بجلسة صاحب الطرمبة الجديد. بناخد معرّف المستخدم بس وبنربطه بالطرمبة.
  createOwnerAccount: async function (email, password, name) {
    var res = await fetch(BATROLI_CONFIG.url + '/auth/v1/signup', {
      method: 'POST',
      headers: { apikey: BATROLI_CONFIG.publishableKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email, password: password, data: { name: name || '' } })
    });
    var data = await res.json().catch(function () { return {}; });
    if (!res.ok) {
      var raw = String(data.error_description || data.msg || data.message || '');
      if (/already registered|already exists|user already/i.test(raw)) {
        throw new Error('الحساب ده موجود أصلاً. اختر صاحبه من قائمة «صاحب الطرمبة» فوق بدل إنشاء حساب جديد.');
      }
      if (/password/i.test(raw)) {
        throw new Error('كلمة المرور ضعيفة أو قصيرة — اختر كلمة مرور أطول (٦ حروف على الأقل).');
      }
      if (/invalid.*email|email.*invalid/i.test(raw)) {
        throw new Error('البريد الإلكتروني ما صحيح، تأكد منه.');
      }
      if (/rate limit|too many/i.test(raw)) {
        throw new Error('محاولات كتيرة في وقت قصير، استنى شوية وحاول تاني.');
      }
      throw new Error(raw || 'ما قدرنا نعمل حساب صاحب الطرمبة');
    }
    // Supabase بيرجع جلسة فيها user لو تأكيد البريد مقفول،
    // وبيرجع user براهو لو التأكيد مفعّل ولسه ما اتأكد.
    var user = data.user || data;
    // حساب موجود أصلاً: Supabase بيخفي ده ويرجع user من غير identities
    if (user && Array.isArray(user.identities) && user.identities.length === 0) {
      throw new Error('الحساب ده موجود أصلاً. اختر صاحبه من قائمة «صاحب الطرمبة» فوق بدل إنشاء حساب جديد.');
    }
    if (!user || !user.id) throw new Error('اتعمل الطلب لكن ما رجع معرّف الحساب، حاول تاني.');
    return {
      userId: user.id,
      email: email,
      // لو ما في جلسة راجعة معناها تأكيد البريد مفعّل في Supabase،
      // وصاحب الطرمبة لازم يأكد بريده قبل أول دخول
      needsConfirmation: !data.access_token
    };
  },
  setStationOwner: async function (stationId, ownerId) {
    await BatroliData.request(
      '/rest/v1/stations?id=eq.' + encodeURIComponent(stationId), {
        method: 'PATCH', headers: { Prefer: 'return=minimal' },
        body: JSON.stringify({ owner_id: ownerId || null })
      });
  },
  signOut: async function () {
    try { await BatroliData.request('/auth/v1/logout', { method: 'POST' }); } catch (e) {}
    BatroliData.clearSession();
  },
  getProfile: async function () {
    var s = await BatroliData.refreshSession();
    if (!s || !s.user) return null;
    var rows = await BatroliData.request(
      '/rest/v1/profiles?select=*&id=eq.' + encodeURIComponent(s.user.id));
    return rows && rows[0] ? rows[0] : { id: s.user.id, name: '', role: 'owner' };
  },
  getProfiles: async function () {
    var rows = await BatroliData.request('/rest/v1/profiles?select=id,name,role&order=created_at.asc');
    return rows || [];
  },
  getStation: function (stations, idOrSlug) {
    var key = String(idOrSlug || '').toLowerCase();
    return stations.find(function (s) {
      return s.id === idOrSlug || String(s.slug || '').toLowerCase() === key;
    }) || null;
  },
  getOwnerStations: function (stations, ownerId) {
    return stations.filter(function (s) { return s.ownerId === ownerId; });
  },
  upsertFuel: async function (stationId, station) {
    var rows = ['petrol', 'diesel'].map(function (fuel) {
      return { station_id: stationId, fuel_type: fuel,
        status: station[fuel].status,
        price: station[fuel].pricePerLitre != null ? station[fuel].pricePerLitre : null };
    });
    await BatroliData.request('/rest/v1/fuel_status?on_conflict=station_id,fuel_type', {
      method: 'POST',
      headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
      body: JSON.stringify(rows)
    });
  },
  saveStation: async function (station, isNew) {
    station = normalizeStation(station);
    async function attempt(includeSlug) {
      var row = stationToRow(station);
      if (!includeSlug) delete row.slug;
      if (isNew || !station.id) {
        var inserted = await BatroliData.request('/rest/v1/stations', {
          method: 'POST', headers: { Prefer: 'return=representation' },
          body: JSON.stringify(row)
        });
        return inserted[0];
      }
      var updated = await BatroliData.request(
        '/rest/v1/stations?id=eq.' + encodeURIComponent(station.id), {
          method: 'PATCH', headers: { Prefer: 'return=representation' },
          body: JSON.stringify(row)
        });
      return updated[0];
    }
    var saved;
    try {
      saved = await attempt(true);
    } catch (e) {
      // لو عمود slug لسه ما اتضاف في قاعدة البيانات، احفظ من غيره
      // والرابط بيشتغل بالاسم المشتق في الواجهة لحد ما يتشغّل add-slug.sql
      if (!/slug/i.test(e.message || '')) throw e;
      saved = await attempt(false);
    }
    await BatroliData.upsertFuel(saved.id, station);
    return saved.id;
  },
  updateStationFields: async function (station, fields) {
    var merged = normalizeStation(Object.assign({}, station, fields));
    await BatroliData.saveStation(merged, false);
    return merged;
  },
  deleteStation: async function (id) {
    await BatroliData.request('/rest/v1/stations?id=eq.' + encodeURIComponent(id),
      { method: 'DELETE', headers: { Prefer: 'return=minimal' } });
  },
  duplicateStation: async function (station) {
    var copy = normalizeStation(JSON.parse(JSON.stringify(station)));
    copy.id = ''; copy.name = station.name + ' (نسخة)'; copy.featured = false;
    copy.slug = (station.slug || slugifyStation(station.name, station.id)) + '-copy';
    return BatroliData.saveStation(copy, true);
  },
  seedDemo: async function () {
    for (var i = 0; i < DEMO_STATIONS.length; i++) {
      var s = normalizeStation(JSON.parse(JSON.stringify(DEMO_STATIONS[i])));
      s.id = ''; s.ownerId = ''; s.slug = String(i + 1);
      await BatroliData.saveStation(s, true);
    }
  },
  uploadPhoto: async function (file) {
    var session = await BatroliData.refreshSession();
    if (!session) throw new Error('سجّل دخولك أول');
    var safe = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    var path = session.user.id + '/' + Date.now() + '-' + safe;
    var res = await fetch(BATROLI_CONFIG.url + '/storage/v1/object/station-photos/' + path, {
      method: 'POST',
      headers: { apikey: BATROLI_CONFIG.publishableKey,
        Authorization: 'Bearer ' + session.access_token,
        'Content-Type': file.type || 'application/octet-stream', 'x-upsert': 'true' },
      body: file
    });
    if (!res.ok) throw new Error('رفع الصورة فشل (' + res.status + ')');
    return BATROLI_CONFIG.url + '/storage/v1/object/public/station-photos/' + path;
  },
  exportJSON: function (stations) {
    return JSON.stringify({ app: 'batroli', version: 2, stations: stations }, null, 2);
  },
  parseImport: function (text) {
    var parsed = JSON.parse(text);
    var list = Array.isArray(parsed) ? parsed : parsed.stations;
    if (!Array.isArray(list) || !list.length) throw new Error('الملف ما فيه طرمبات');
    return list.map(function (s) {
      var n = normalizeStation(s);
      if (!n.name) throw new Error('في طرمبة من غير اسم في الملف');
      n.id = '';
      if (!/^[0-9a-f-]{36}$/i.test(n.ownerId)) n.ownerId = '';
      return n;
    });
  }
};
