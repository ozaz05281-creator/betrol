// ============================================================
// بترولي — منطق التطبيق بجافاسكربت عادي
// الصفحات: الرئيسية #/ ، الطرمبات #/stations ، الخريطة #/map
// عن بترولي #/about ، تفاصيل طرمبة #/station/ID
// الإدارة #/admin وصاحب الطرمبة #/<slug> (و#/owner/<slug> لسه شغال) — روابط مباشرة بس،
// ما ظاهرين في واجهة التطبيق.
// البيانات حقيقية من Supabase (js/config.js + js/data.js).
// دخول الإدارة #/admin ببريد الإدارة الرئيسي بس ومن غير إنشاء حساب.
// دخول أصحاب الطرمبات #/login مخفي ودخول بس — ما في تسجيل عام.
// حساب صاحب الطرمبة وكلمة مروره بيتنشئوا من لوحة الإدارة بس.
// ============================================================

// ---------- الحالة العامة ----------
var ADMIN_EMAIL = 'bdalzyzalamam744@gmail.com';
var state = {
  stations: [], loading: true, loadError: '', profile: null,
  profiles: [], profilesLoaded: false, profilesLoading: false,
  query: '',
  fuel: 'petrol',          // في الرئيسية: petrol أو diesel
  userLocation: null,      // { lat, lng } بعد إذن الموقع
  locationState: 'idle',   // idle | loading | granted | denied | error
  locationPromptChecked: false,
  selectedId: null,
  // فلاتر صفحة الطرمبات/الخريطة
  search: { query: '', fuel: 'petrol', radiusKm: null, statuses: [], view: 'list' },
  toastTimer: null
};

function syncStations(stations) { state.stations = stations; }
async function reloadStations() {
  state.stations = await BatroliData.loadStations();
  return state.stations;
}
function loadingHtml() {
  return '<main class="content"><div class="empty-state"><p>بنحمّل الطرمبات...</p></div></main>';
}
function loadErrorHtml() {
  return '<main class="content"><div class="empty-state"><p>ما قدرنا نتصل بقاعدة البيانات. ' +
    esc(state.loadError) + '</p><button type="button" class="reset-btn" id="retryLoad">حاول تاني</button></div></main>';
}
function bindRetry() {
  var b = document.getElementById('retryLoad');
  if (b) b.addEventListener('click', function () { initLoad(); });
}
async function initLoad() {
  state.loading = true; state.loadError = ''; render();
  try { await reloadStations(); }
  catch (e) { state.loadError = e.message || ''; }
  state.loading = false; render();
}
function logoutButtonHtml() {
  return '<div class="action-row"><button type="button" class="secondary-btn" id="logoutBtn">تسجيل الخروج</button></div>';
}
function bindLogout() {
  var b = document.getElementById('logoutBtn');
  if (b) b.addEventListener('click', async function () {
    await BatroliData.signOut(); state.profile = null;
    showToast('اتسجل خروجك'); navigate('#/');
  });
}

// ---------- أدوات صغيرة ----------
function esc(text) {
  return String(text == null ? '' : text)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
function haversineKm(lat1, lng1, lat2, lng2) {
  var R = 6371, dLat = (lat2 - lat1) * Math.PI / 180, dLng = (lng2 - lng1) * Math.PI / 180;
  var a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}
function distanceOf(station) {
  return state.userLocation
    ? haversineKm(state.userLocation.lat, state.userLocation.lng, station.lat, station.lng)
    : station.demoDistanceKm;
}
function formatDistance(km) {
  if (km == null) return '';
  return km < 1 ? Math.round(km * 1000) + ' متر' : km.toFixed(1) + ' كم';
}
function formatPrice(n) { return Number(n).toLocaleString('ar-EG'); }
function directionsUrl(s) {
  return 'https://www.google.com/maps/dir/?api=1&destination=' + s.lat + ',' + s.lng;
}
function showToast(message) {
  var box = document.getElementById('toastBox');
  box.innerHTML = '<div class="toast" role="status">' + esc(message) + '</div>';
  clearTimeout(state.toastTimer);
  state.toastTimer = setTimeout(function () { box.innerHTML = ''; }, 3500);
}
function navigate(hash) { window.location.hash = hash; }
function stationSlug(s) { return s.slug || slugifyStation(s.name, s.id); }
function stationHash(s) { return '#/station/' + encodeURIComponent(stationSlug(s)); }
function ownerHash(s) { return '#/' + encodeURIComponent(stationSlug(s)); }
function fullHashUrl(hash) {
  return window.location.origin + window.location.pathname + window.location.search + hash;
}
function copyText(text, message) {
  function done() { showToast(message || 'اتنسخ الرابط'); }
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(done).catch(function () {
      window.prompt('انسخ الرابط:', text);
    });
  } else {
    window.prompt('انسخ الرابط:', text);
  }
}

// ---------- أيقونات SVG ----------
function icon(paths, size) {
  size = size || 22;
  return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" ' +
    'stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    paths + '</svg>';
}
var ICONS = {
  home: icon('<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M9 21v-6h6v6"/>'),
  fuel: icon('<path d="M4 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16"/><path d="M14 9h2.5A1.5 1.5 0 0 1 18 10.5V16a2 2 0 0 0 4 0V9.8a2 2 0 0 0-.6-1.4L19 6"/><path d="M2 21h14"/><rect x="7" y="6" width="4" height="5"/>'),
  map: icon('<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2Z"/><path d="M9 4v14M15 6v14"/>'),
  shield: icon('<path d="M12 3l7 3v5c0 5-3.5 8.5-7 10-3.5-1.5-7-5-7-10V6l7-3Z"/><path d="m9 12 2 2 4-4"/>'),
  pin: icon('<path d="M12 21s-7-5.5-7-11a7 7 0 0 1 14 0c0 5.5-7 11-7 11Z"/><circle cx="12" cy="10" r="2.6"/>', 18),
  search: icon('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>', 20),
  locate: icon('<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/><circle cx="12" cy="12" r="7"/>'),
  check: icon('<path d="m4 12.5 5 5L20 6.5"/>', 15),
  nav: icon('<path d="m21 3-9.5 18-2.5-7.5L1.5 11 21 3Z"/>', 18),
  clock: icon('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', 18),
  share: icon('<circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="m8.2 10.8 7.6-3.6M8.2 13.2l7.6 3.6"/>', 18)
};

// ---------- القائمة الجانبية ----------
var NAV_ITEMS = [
  { label: 'الرئيسية', icon: ICONS.home, hash: '#/', page: 'home' },
  { label: 'الطرمبات', icon: ICONS.fuel, hash: '#/stations', page: 'stations' },
  { label: 'الخريطة', icon: ICONS.map, hash: '#/map', page: 'map' },
  { label: 'عن بترولي', icon: ICONS.shield, hash: '#/about', page: 'about' }
];
function renderDrawer(activePage) {
  document.getElementById('drawerNav').innerHTML = NAV_ITEMS.map(function (item) {
    var active = item.page === activePage || (item.page === 'stations' && activePage === 'station');
    return '<button type="button" class="drawer-item' + (active ? ' active' : '') + '"' +
      ' data-hash="' + item.hash + '">' +
      '<span class="drawer-icon">' + item.icon + '</span><span>' + item.label + '</span></button>';
  }).join('');
  var buttons = document.querySelectorAll('#drawerNav .drawer-item');
  buttons.forEach(function (btn) {
    btn.addEventListener('click', function () { closeDrawer(); navigate(btn.dataset.hash); });
  });
}
function openDrawer() {
  document.getElementById('sideDrawer').classList.add('open');
  document.getElementById('drawerOverlay').classList.add('open');
  document.getElementById('sideDrawer').setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}
function closeDrawer() {
  document.getElementById('sideDrawer').classList.remove('open');
  document.getElementById('drawerOverlay').classList.remove('open');
  document.getElementById('sideDrawer').setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

// ---------- تحديد الموقع ----------
var LOCATION_PREFERENCE_KEY = 'batroli-location-preference';
var LOCATION_PROMPT_AGAIN_MS = 7 * 24 * 60 * 60 * 1000;

function readLocationPreference() {
  try {
    var saved = JSON.parse(window.localStorage.getItem(LOCATION_PREFERENCE_KEY) || 'null');
    return saved && typeof saved === 'object' ? saved : null;
  } catch (e) {
    return null;
  }
}
function saveLocationPreference(choice, coords) {
  try {
    window.localStorage.setItem(LOCATION_PREFERENCE_KEY, JSON.stringify({
      choice: choice,
      at: Date.now(),
      coords: coords || null
    }));
  } catch (e) {
    // التطبيق بيشتغل عادي حتى لو المتصفح منع التخزين المحلي.
  }
}
function locate(after) {
  if (!('geolocation' in navigator)) {
    state.locationState = 'error';
    saveLocationPreference('error');
    showToast('المتصفح ده ما بيدعم تحديد الموقع، لكن البحث اليدوي شغال عادي');
    if (after) after();
    return;
  }
  state.locationState = 'loading';
  if (after) after();
  navigator.geolocation.getCurrentPosition(
    function (pos) {
      state.userLocation = { lat: pos.coords.latitude, lng: pos.coords.longitude };
      state.locationState = 'granted';
      saveLocationPreference('granted', state.userLocation);
      showToast('تم تفعيل موقعك، ورتبنا الطرمبات حسب القرب منك');
      render();
    },
    function (err) {
      var denied = err.code === err.PERMISSION_DENIED;
      state.locationState = denied ? 'denied' : 'error';
      saveLocationPreference(denied ? 'denied' : 'error');
      showToast(denied
        ? 'ما اتفعّل الموقع — تقدر تفعّله بعدين من زر «استخدم موقعي الحالي» أو إعدادات المتصفح'
        : 'ما قدرنا نحدد موقعك هسع، والبحث اليدوي شغال عادي');
      render();
    },
    { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
  );
}
function closeLocationPrompt() {
  var box = document.getElementById('locationPrompt');
  if (box) box.innerHTML = '';
  if (!document.getElementById('sideDrawer').classList.contains('open')) {
    document.body.style.overflow = '';
  }
}
function dismissLocationPrompt() {
  saveLocationPreference('later');
  closeLocationPrompt();
  showToast('تمام، تقدر تفعّل موقعك في أي وقت من زر «استخدم موقعي الحالي»');
}
function showLocationPrompt() {
  var box = document.getElementById('locationPrompt');
  if (!box || box.innerHTML) return;
  box.innerHTML =
    '<div class="location-modal-overlay" id="locationModalOverlay">' +
      '<section class="location-modal" role="dialog" aria-modal="true" ' +
        'aria-labelledby="locationModalTitle" aria-describedby="locationModalText">' +
        '<div class="location-modal-icon" aria-hidden="true">' + ICONS.locate + '</div>' +
        '<h2 id="locationModalTitle">فعّل موقعك عشان نوريك الأقرب</h2>' +
        '<p id="locationModalText">بترولي بيستخدم موقعك بس عشان يرتب الطرمبات حسب قربها منك ' +
          'ويوريك المسافة الحقيقية. لو ما عايز، البحث اليدوي شغال عادي.</p>' +
        '<div class="location-modal-actions">' +
          '<button type="button" class="search-btn" id="enableLocationBtn">' +
            ICONS.pin + ' فعّل الموقع</button>' +
          '<button type="button" class="secondary-btn" id="laterLocationBtn">لاحقاً</button>' +
        '</div>' +
      '</section>' +
    '</div>';
  document.body.style.overflow = 'hidden';
  document.getElementById('enableLocationBtn').addEventListener('click', function () {
    // إغلاق نافذتنا أولاً، وبعدها ضغطة الزائر نفسها بتفتح نافذة إذن المتصفح.
    closeLocationPrompt();
    locate(render);
  });
  document.getElementById('laterLocationBtn').addEventListener('click', dismissLocationPrompt);
  document.getElementById('locationModalOverlay').addEventListener('click', function (e) {
    if (e.target === e.currentTarget) dismissLocationPrompt();
  });
  document.getElementById('enableLocationBtn').focus();
}
function maybeShowLocationPrompt() {
  if (state.locationPromptChecked) return;
  state.locationPromptChecked = true;

  var saved = readLocationPreference();
  var savedAt = saved && Number(saved.at);
  var isRecent = savedAt && Date.now() - savedAt < LOCATION_PROMPT_AGAIN_MS;

  if (saved && saved.choice === 'granted' && saved.coords &&
      isFinite(saved.coords.lat) && isFinite(saved.coords.lng)) {
    state.userLocation = { lat: Number(saved.coords.lat), lng: Number(saved.coords.lng) };
    state.locationState = 'granted';
    if (isRecent) return;
    // بعد أسبوع بنطلب تحديث الموقع من جديد، من غير إزعاج في كل زيارة.
  } else if (isRecent) {
    if (saved.choice === 'denied') state.locationState = 'denied';
    return;
  }

  // لو الإذن ممنوح أصلاً من المتصفح، ما في داعي نعرض النافذة تاني.
  if (navigator.permissions && navigator.permissions.query) {
    try {
      navigator.permissions.query({ name: 'geolocation' }).then(function (permission) {
        if (permission.state === 'granted') {
          locate(render);
        } else if (permission.state === 'denied') {
          state.locationState = 'denied';
          saveLocationPreference('denied');
          render();
        } else {
          showLocationPrompt();
        }
      }).catch(showLocationPrompt);
    } catch (e) {
      showLocationPrompt();
    }
  } else {
    showLocationPrompt();
  }
}
function locateButtonHtml() {
  var label = state.locationState === 'loading' ? 'جاري تحديد موقعك...'
    : state.locationState === 'granted' ? 'موقعك محدد — اضغط للتحديث'
    : 'استخدم موقعي الحالي';
  return '<button type="button" class="locate-btn" id="locateBtn"' +
    (state.locationState === 'loading' ? ' disabled' : '') + '>' +
    ICONS.locate + label + '</button>' +
    (state.locationState === 'denied'
      ? '<p class="location-note">الموقع ما مفعّل. اضغط الزر الفوق لتفعيله، أو فعّل الإذن من إعدادات المتصفح عشان تشوف القرب الحقيقي.</p>'
      : '');
}
function bindLocate() {
  var btn = document.getElementById('locateBtn');
  if (btn) btn.addEventListener('click', function () { locate(render); });
}

// ---------- بطاقة طرمبة ----------
function mainStatusOf(station, fuelChoice) {
  if (fuelChoice === 'both') {
    return STATUS_RANK[station.petrol.status] <= STATUS_RANK[station.diesel.status]
      ? station.petrol.status : station.diesel.status;
  }
  return station[fuelChoice].status;
}
function stationCardHtml(station, distanceKm, fuelChoice, highlighted) {
  var main = mainStatusOf(station, fuelChoice);
  var fuelBoxes = ['petrol', 'diesel'].map(function (fuel) {
    var info = station[fuel];
    var selected = fuelChoice === 'both' || fuel === fuelChoice;
    return '<div class="fuel-price' + (selected ? ' selected' : '') + '">' +
      '<span class="fuel-name">' + ICONS.fuel + ' ' + FUEL_LABELS[fuel] + '</span>' +
      '<strong>' + (info.pricePerLitre != null
        ? formatPrice(info.pricePerLitre) + ' <small>ج.س/لتر</small>'
        : '<small>السعر غير متوفر</small>') + '</strong>' +
      '<span class="mini-status ' + info.status + '">' + STATUS_LABELS[info.status] + '</span></div>';
  }).join('');
  return '<article id="station-' + station.id + '" class="station-card' +
    (highlighted ? ' highlighted' : '') + '">' +
    '<div class="station-head">' +
      (station.featured ? '<span class="featured-badge">مميزة</span>' : '') +
      '<span class="status-badge ' + main + '">' +
        (main === 'available' ? ICONS.check : '') + STATUS_LABELS[main] + '</span>' +
      '<div><h3><button type="button" class="station-name-btn" data-open-station="' + esc(stationSlug(station)) + '">' +
        esc(station.name) + '</button></h3>' +
      '<p class="station-meta">' + ICONS.pin +
        (distanceKm != null ? formatDistance(distanceKm) + ' • ' : '') +
        esc(station.city) + ' – ' + esc(station.area) + '</p></div>' +
      (station.photoUrl
        ? '<img class="station-thumb photo" src="' + esc(station.photoUrl) + '" alt="" />'
        : '<svg class="station-thumb" viewBox="0 0 96 72" aria-hidden="true">' +
        '<rect width="96" height="72" rx="10" fill="#bae6fd"/><rect y="50" width="96" height="22" fill="#14532d"/>' +
        '<polygon points="10,30 86,22 94,34 18,40" fill="#16a34a"/>' +
        '<rect x="26" y="38" width="5" height="16" fill="#f8fafc"/><rect x="62" y="36" width="5" height="18" fill="#f8fafc"/>' +
        '<rect x="40" y="40" width="11" height="16" rx="2" fill="#0b5d3b"/><rect x="43" y="43" width="5" height="5" rx="1" fill="#dcfce7"/></svg>') +
    '</div>' +
    '<div class="fuel-prices">' + fuelBoxes + '</div>' +
    '<div class="station-foot">' +
      '<span class="updated"><span class="operating-badge ' + station.operatingStatus + '">' +
        OPERATING_LABELS[station.operatingStatus] + '</span> آخر تحديث: ' + esc(station.updatedAt) + '</span>' +
      '<a class="nav-btn" href="' + directionsUrl(station) + '" target="_blank" rel="noreferrer">' +
        ICONS.nav + ' بدء الملاحة</a>' +
    '</div></article>';
}
function bindStationCards() {
  document.querySelectorAll('[data-open-station]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      navigate('#/station/' + encodeURIComponent(btn.dataset.openStation));
    });
  });
}
function pageHeadHtml(title) {
  return '<div class="search-page-head">' +
    '<button type="button" class="back-btn" id="backBtn">رجوع</button>' +
    '<h1>' + esc(title) + '</h1></div>';
}
function bindBack() {
  var btn = document.getElementById('backBtn');
  if (btn) btn.addEventListener('click', function () {
    if (window.history.length > 1) window.history.back(); else navigate('#/');
  });
}

// ---------- الرئيسية: البانر مكان الرسمة ----------
// ---------- بانر منزلق في أعلى الرئيسية ----------
var bannerTimer = null;
var bannerIndex = 0;

function stopBanner() {
  if (bannerTimer) { clearInterval(bannerTimer); bannerTimer = null; }
}

function bannerIconHtml(name) {
  var paths = {
    fuel: '<rect x="5" y="3" width="10" height="18" rx="2"/><path d="M8 7h4v4H8z"/><path d="M15 9l2.5 2.5V18a2 2 0 0 0 4 0v-6.5L19 9"/>',
    pin: '<path d="M12 21s-7-5.6-7-11a7 7 0 0 1 14 0c0 5.4-7 11-7 11Z"/><circle cx="12" cy="10" r="2.8"/>',
    refresh: '<path d="M20 12a8 8 0 1 1-2.3-5.6"/><path d="M20 3v4h-4"/>'
  };
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" ' +
    'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    (paths[name] || paths.fuel) + '</svg>';
}

function bannerHtml() {
  var slides = (typeof HOME_BANNER_SLIDES !== 'undefined' ? HOME_BANNER_SLIDES : []);
  if (!slides.length) return '';
  var items = slides.map(function (slide, i) {
    return '<button type="button" class="banner-slide banner-slide-' + (i % 3) + '"' +
      ' data-banner-hash="' + esc(slide.hash || '#/stations') + '"' +
      ' aria-label="' + esc(slide.title) + '">' +
      '<span class="banner-art" aria-hidden="true">' +
        '<span class="banner-ring banner-ring-a"></span>' +
        '<span class="banner-ring banner-ring-b"></span>' +
        '<span class="banner-icon">' + bannerIconHtml(slide.icon) + '</span>' +
      '</span>' +
      '<span class="banner-text"><strong>' + esc(slide.title) + '</strong>' +
      '<small>' + esc(slide.subtitle) + '</small></span>' +
      '</button>';
  }).join('');
  var dots = slides.map(function (slide, i) {
    return '<button type="button" class="banner-dot' + (i === bannerIndex ? ' active' : '') +
      '" data-banner-dot="' + i + '" aria-label="الشريحة ' + (i + 1) + '"></button>';
  }).join('');
  return '<section class="home-banner" id="homeBanner" aria-label="مميزات بترولي">' +
    '<div class="banner-viewport"><div class="banner-track" id="bannerTrack">' +
    items + '</div></div>' +
    '<div class="banner-dots">' + dots + '</div></section>';
}

function initBanner() {
  stopBanner();
  var banner = document.getElementById('homeBanner');
  var track = document.getElementById('bannerTrack');
  if (!banner || !track) return;
  var count = track.children.length;
  if (count < 2) return;
  if (bannerIndex >= count) bannerIndex = 0;
  var paused = false;
  var reduced = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function show(i) {
    bannerIndex = ((i % count) + count) % count;
    track.style.transform = 'translateX(-' + (bannerIndex * 100) + '%)';
    banner.querySelectorAll('[data-banner-dot]').forEach(function (dot, d) {
      dot.classList.toggle('active', d === bannerIndex);
    });
  }
  function play() {
    stopBanner();
    if (reduced) return;
    bannerTimer = setInterval(function () {
      if (!paused && !document.hidden) show(bannerIndex + 1);
    }, 4000);
  }

  show(bannerIndex);
  play();

  banner.querySelectorAll('[data-banner-dot]').forEach(function (dot) {
    dot.addEventListener('click', function () {
      show(Number(dot.dataset.bannerDot));
      play();
    });
  });
  banner.querySelectorAll('[data-banner-hash]').forEach(function (slide) {
    slide.addEventListener('click', function () {
      navigate(slide.dataset.bannerHash);
    });
  });

  banner.addEventListener('mouseenter', function () { paused = true; });
  banner.addEventListener('mouseleave', function () { paused = false; });
  banner.addEventListener('focusin', function () { paused = true; });
  banner.addEventListener('focusout', function () { paused = false; });

  var startX = null;
  banner.addEventListener('touchstart', function (e) {
    paused = true;
    startX = e.changedTouches[0].clientX;
  }, { passive: true });
  banner.addEventListener('touchend', function (e) {
    paused = false;
    if (startX === null) return;
    var dx = e.changedTouches[0].clientX - startX;
    startX = null;
    if (Math.abs(dx) < 40) return;
    show(bannerIndex + (dx < 0 ? 1 : -1));
    play();
  }, { passive: true });
}

// خريطة مرسومة بسيطة في الرئيسية (دبابيس على شبكة)
function mapPreviewHtml(stations) {
  if (!stations.length) return '';
  var lats = stations.map(function (s) { return s.lat; });
  var lngs = stations.map(function (s) { return s.lng; });
  var minLat = Math.min.apply(null, lats), maxLat = Math.max.apply(null, lats);
  var minLng = Math.min.apply(null, lngs), maxLng = Math.max.apply(null, lngs);
  var pins = stations.map(function (s) {
    var x = maxLng === minLng ? 50 : 12 + (s.lng - minLng) / (maxLng - minLng) * 76;
    var y = maxLat === minLat ? 50 : 82 - (s.lat - minLat) / (maxLat - minLat) * 64;
    var color = s[state.fuel].status === 'available' ? '#16a34a' : '#d97706';
    return '<button type="button" class="map-pin' + (state.selectedId === s.id ? ' selected' : '') +
      '" style="inset-inline-start:' + x + '%;top:' + y + '%" data-pin="' + s.id +
      '" aria-label="' + esc(s.name) + '">' +
      '<svg width="34" height="42" viewBox="0 0 24 30" aria-hidden="true">' +
      '<path d="M12 29S2 19 2 11a10 10 0 0 1 20 0c0 8-10 18-10 18Z" fill="' + color + '" stroke="#fff" stroke-width="1.6"/>' +
      '<circle cx="12" cy="11" r="4" fill="#fff"/></svg></button>';
  }).join('');
  return '<div class="map-preview">' +
    '<svg viewBox="0 0 400 230" preserveAspectRatio="none" aria-hidden="true">' +
    '<rect width="400" height="230" fill="#e7f4ec"/>' +
    '<g stroke="#cfe6d8" stroke-width="10"><path d="M0 60 H400"/><path d="M0 150 H400"/><path d="M90 0 V230"/><path d="M230 0 V230"/><path d="M330 0 V230"/></g>' +
    '<g stroke="#ffffff" stroke-width="5"><path d="M0 105 H400"/><path d="M160 0 V230"/><path d="M0 200 C120 170 280 215 400 185"/></g>' +
    '<path d="M-10 30 C110 55 250 5 410 45" stroke="#bae6fd" stroke-width="16" fill="none"/>' +
    '</svg>' + pins +
    (state.userLocation ? '<span class="user-dot" style="inset-inline-start:50%;top:55%"></span>' : '') +
    '<button type="button" class="map-locate" id="mapLocateBtn" aria-label="استخدم موقعي">' + ICONS.locate + '</button>' +
    '<span class="map-updated"><span class="dot"></span> محدّث الآن</span></div>';
}

function homeResults() {
  var q = state.query.trim();
  return state.stations
    .filter(function (s) { return !q || s.name.includes(q) || s.area.includes(q) || s.city.includes(q); })
    .filter(function (s) {
      return s[state.fuel].status === 'available' || s[state.fuel].status === 'limited';
    })
    .map(function (s) { return { station: s, distance: distanceOf(s) }; })
    .sort(function (a, b) {
      var rank = function (x) { return x.station[state.fuel].status === 'available' ? 0 : 1; };
      return rank(a) - rank(b) || (b.station.featured - a.station.featured) || a.distance - b.distance;
    });
}

function renderHome() {
  maybeShowLocationPrompt();
  var results = homeResults();
  var fuelButtons = ['petrol', 'diesel'].map(function (fuel) {
    return '<button type="button" class="fuel-btn' + (state.fuel === fuel ? ' active' : '') +
      '" data-fuel="' + fuel + '">' + ICONS.fuel + ' ' + FUEL_LABELS[fuel] + '</button>';
  }).join('');
  var list = state.stations.length === 0
    ? '<div class="empty-state"><p>لا توجد طرمبات بعد.</p></div>'
    : results.length === 0
    ? '<div class="empty-state"><p>ما في طرمبة مطابقة لبحثك فيها ' + FUEL_LABELS[state.fuel] + '.</p>' +
      '<button type="button" class="reset-btn" id="resetSearch">مسح البحث وعرض الكل</button></div>'
    : '<div class="station-list">' + results.map(function (r) {
        return stationCardHtml(r.station, r.distance, state.fuel, state.selectedId === r.station.id);
      }).join('') + '</div>';

  document.getElementById('page').innerHTML = bannerHtml() +
    '<main class="content">' +
    '<form class="search-bar" id="homeSearchForm"><span class="search-icon">' + ICONS.search + '</span>' +
      '<input id="homeQuery" type="search" placeholder="ابحث عن منطقة أو طرمبة..." value="' + esc(state.query) + '" />' +
      (state.query ? '<button type="button" class="clear-btn" id="clearQuery" aria-label="مسح البحث">×</button>' : '') +
    '</form>' +
    locateButtonHtml() +
    '<div class="fuel-toggle">' + fuelButtons + '</div>' +
    '<button type="button" class="search-btn" id="goStations">' + ICONS.search + ' ابحث عن الطرمبات</button>' +
    '<section class="results" id="resultsSection" aria-label="الطرمبات القريبة">' +
      '<div class="results-head"><h2>' + ICONS.pin + ' الطرمبات القريبة</h2>' +
      '<button type="button" class="show-all" id="showAll">عرض الكل ←</button></div>' +
      mapPreviewHtml(results.map(function (r) { return r.station; })) +
      '<p class="results-count" role="status">لقينا ' + results.length + ' ' +
        (results.length === 1 ? 'طرمبة' : 'طرمبات') + ' فيها ' + FUEL_LABELS[state.fuel] +
        (state.query.trim() ? ' مطابقة لـ«' + esc(state.query.trim()) + '»' : '') + '</p>' +
      list +
    '</section></main>';

  var input = document.getElementById('homeQuery');
  input.addEventListener('input', function () {
    state.query = input.value;
    var pos = input.selectionStart;
    renderHome();
    var again = document.getElementById('homeQuery');
    again.focus(); again.setSelectionRange(pos, pos);
  });
  document.getElementById('homeSearchForm').addEventListener('submit', function (e) {
    e.preventDefault();
    document.getElementById('resultsSection').scrollIntoView({ behavior: 'smooth' });
  });
  var clear = document.getElementById('clearQuery');
  if (clear) clear.addEventListener('click', function () { state.query = ''; renderHome(); });
  bindLocate();
  document.querySelectorAll('[data-fuel]').forEach(function (btn) {
    btn.addEventListener('click', function () { state.fuel = btn.dataset.fuel; renderHome(); });
  });
  document.getElementById('goStations').addEventListener('click', function () {
    state.search.query = state.query;
    state.search.fuel = state.fuel;
    state.search.view = 'list';
    navigate('#/stations');
  });
  document.getElementById('showAll').addEventListener('click', function () {
    state.query = '';
    showToast('عرضنا كل الطرمبات المتوفر فيها الوقود المختار');
    renderHome();
  });
  var reset = document.getElementById('resetSearch');
  if (reset) reset.addEventListener('click', function () { state.query = ''; renderHome(); });
  var mapLocate = document.getElementById('mapLocateBtn');
  if (mapLocate) mapLocate.addEventListener('click', function () { locate(render); });
  document.querySelectorAll('[data-pin]').forEach(function (pin) {
    pin.addEventListener('click', function () {
      state.selectedId = pin.dataset.pin;
      renderHome();
      var card = document.getElementById('station-' + pin.dataset.pin);
      if (card) card.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  });
  bindStationCards();
  initBanner();
}

// ---------- صفحة الطرمبات / الخريطة ----------
function relevantStatuses(station, fuel) {
  return fuel === 'both'
    ? [station.petrol.status, station.diesel.status]
    : [station[fuel].status];
}
function filterAndSortStations() {
  var f = state.search;
  var q = f.query.trim();
  return state.stations
    .filter(function (s) { return !q || s.name.includes(q) || s.area.includes(q) || s.city.includes(q); })
    .filter(function (s) {
      var statuses = relevantStatuses(s, f.fuel);
      if (f.fuel === 'both' && !statuses.some(function (x) {
        return x === 'available' || x === 'limited';
      })) return false;
      if (f.statuses.length && !statuses.some(function (x) {
        return f.statuses.includes(x);
      })) return false;
      return true;
    })
    .map(function (s) {
      return {
        station: s,
        distanceKm: state.userLocation
          ? haversineKm(state.userLocation.lat, state.userLocation.lng, s.lat, s.lng)
          : null
      };
    })
    .filter(function (r) {
      return f.radiusKm == null || r.distanceKm == null || r.distanceKm <= f.radiusKm;
    })
    .sort(function (a, b) {
      var rank = function (r) {
        return Math.min.apply(null, relevantStatuses(r.station, f.fuel).map(function (x) {
          return STATUS_RANK[x];
        }));
      };
      var byRank = rank(a) - rank(b);
      if (byRank) return byRank;
      var da = a.distanceKm != null ? a.distanceKm : a.station.demoDistanceKm;
      var db = b.distanceKm != null ? b.distanceKm : b.station.demoDistanceKm;
      return da - db || a.station.name.localeCompare(b.station.name, 'ar');
    });
}

var leafletMap = null;
function renderSearchPage(title) {
  var f = state.search;
  var results = filterAndSortStations();
  function chips(options, current, attr) {
    return options.map(function (o) {
      return '<button type="button" class="chip' + (String(current) === String(o.value) ? ' active' : '') +
        '" data-' + attr + '="' + o.value + '">' + o.label + '</button>';
    }).join('');
  }
  var statusChips = ['available', 'limited', 'unconfirmed', 'unavailable'].map(function (s) {
    return '<button type="button" class="chip status-chip ' + s +
      (f.statuses.includes(s) ? ' active' : '') + '" data-status="' + s + '">' +
      STATUS_LABELS[s] + '</button>';
  }).join('');

  var body = f.view === 'map'
    ? '<div class="stations-map-wrap"><div class="stations-map" id="stationsMap"></div>' +
      '</div>' +
      '<div id="mapFallback"></div>'
    : (state.stations.length === 0
      ? '<div class="empty-state"><p>لا توجد طرمبات بعد.</p></div>'
      : results.length === 0
      ? '<div class="empty-state"><p>ما في طرمبات مطابقة للفلاتر دي.</p>' +
        '<button type="button" class="reset-btn" id="resetFilters">مسح الفلاتر</button></div>'
      : '<div class="station-list">' + results.map(function (r) {
          return stationCardHtml(r.station,
            r.distanceKm != null ? r.distanceKm : r.station.demoDistanceKm,
            f.fuel, state.selectedId === r.station.id);
        }).join('') + '</div>');

  document.getElementById('page').innerHTML = '<main class="content">' +
    pageHeadHtml(title) +
    '<form class="search-bar" id="searchForm"><span class="search-icon">' + ICONS.search + '</span>' +
      '<input id="searchQuery" type="search" placeholder="ابحث عن منطقة أو حي أو طرمبة..." value="' + esc(f.query) + '" />' +
      (f.query ? '<button type="button" class="clear-btn" id="clearSearch" aria-label="مسح البحث">×</button>' : '') +
    '</form>' +
    locateButtonHtml() +
    '<fieldset class="filter-group"><legend>نوع الوقود</legend><div class="chip-row">' +
      chips([
        { value: 'petrol', label: 'بنزين' },
        { value: 'diesel', label: 'جاز / ديزل' },
        { value: 'both', label: 'كلاهما' }
      ], f.fuel, 'fuel-choice') + '</div></fieldset>' +
    '<fieldset class="filter-group"><legend>المسافة</legend><div class="chip-row">' +
      chips([
        { value: '5', label: '٥ كم' },
        { value: '10', label: '١٠ كم' },
        { value: '20', label: '٢٠ كم' },
        { value: 'all', label: 'كامل المدينة' }
      ], f.radiusKm == null ? 'all' : f.radiusKm, 'radius') + '</div>' +
      (!state.userLocation && f.radiusKm != null
        ? '<p class="location-note">حدد موقعك أول عشان فلتر المسافة يشتغل بالمسافات الحقيقية.</p>' : '') +
    '</fieldset>' +
    '<fieldset class="filter-group"><legend>حالة التوفر</legend><div class="chip-row">' +
      statusChips + '</div></fieldset>' +
    '<div class="view-toggle" role="tablist">' +
      '<button type="button" data-view="list" class="' + (f.view === 'list' ? 'active' : '') + '">القائمة</button>' +
      '<button type="button" data-view="map" class="' + (f.view === 'map' ? 'active' : '') + '">' + ICONS.map + ' الخريطة</button>' +
    '</div>' +
    '<p class="results-count" role="status">لقينا ' + results.length + ' ' +
      (results.length === 1 ? 'طرمبة' : 'طرمبات') + ' — مرتبة: المتوفر أولاً ثم الأقرب</p>' +
    body +
    '</main>';

  bindBack(); bindLocate(); bindStationCards();
  var input = document.getElementById('searchQuery');
  input.addEventListener('input', function () {
    state.search.query = input.value;
    var pos = input.selectionStart;
    renderSearchPage(title);
    var again = document.getElementById('searchQuery');
    again.focus(); again.setSelectionRange(pos, pos);
  });
  document.getElementById('searchForm').addEventListener('submit', function (e) { e.preventDefault(); });
  var clear = document.getElementById('clearSearch');
  if (clear) clear.addEventListener('click', function () { state.search.query = ''; renderSearchPage(title); });
  document.querySelectorAll('[data-fuel-choice]').forEach(function (btn) {
    btn.addEventListener('click', function () { state.search.fuel = btn.dataset.fuelChoice; renderSearchPage(title); });
  });
  document.querySelectorAll('[data-radius]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      state.search.radiusKm = btn.dataset.radius === 'all' ? null : Number(btn.dataset.radius);
      renderSearchPage(title);
    });
  });
  document.querySelectorAll('[data-status]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var s = btn.dataset.status;
      state.search.statuses = state.search.statuses.includes(s)
        ? state.search.statuses.filter(function (x) { return x !== s; })
        : state.search.statuses.concat(s);
      renderSearchPage(title);
    });
  });
  document.querySelectorAll('[data-view]').forEach(function (btn) {
    btn.addEventListener('click', function () { state.search.view = btn.dataset.view; renderSearchPage(title); });
  });
  var reset = document.getElementById('resetFilters');
  if (reset) reset.addEventListener('click', function () {
    state.search = { query: '', fuel: 'petrol', radiusKm: null, statuses: [], view: 'list' };
    renderSearchPage(title);
  });
  if (f.view === 'map') initStationsMap(results);
}

function pinIcon(status, selected) {
  return L.divIcon({
    className: 'batroli-pin-wrap',
    html: '<span class="batroli-pin ' + status + (selected ? ' selected' : '') + '">' +
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="#fff" aria-hidden="true">' +
      '<path d="M12 2C12 2 5 10 5 15a7 7 0 0 0 14 0C19 10 12 2 12 2Z"/></svg></span>',
    iconSize: [34, 34], iconAnchor: [17, 32]
  });
}
function initStationsMap(results) {
  var fallback = document.getElementById('mapFallback');
  if (typeof L === 'undefined') {
    fallback.innerHTML = '<div class="map-fallback"><p>الخريطة ما اتحملت — تأكد من الإنترنت. القائمة شغالة عادي.</p>' +
      '<button type="button" class="reset-btn" id="backToList">ارجع للقائمة</button></div>';
    document.getElementById('backToList').addEventListener('click', function () {
      state.search.view = 'list'; render();
    });
    return;
  }
  if (leafletMap) { leafletMap.remove(); leafletMap = null; }
  leafletMap = L.map('stationsMap', { scrollWheelZoom: false });
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap'
  }).addTo(leafletMap);
  var points = [];
  results.forEach(function (r) {
    var s = r.station;
    points.push([s.lat, s.lng]);
    var marker = L.marker([s.lat, s.lng], {
      icon: pinIcon(mainStatusOf(s, state.search.fuel), state.selectedId === s.id)
    }).addTo(leafletMap);
    marker.bindPopup('<strong>' + esc(s.name) + '</strong><br>' + esc(s.city) + ' – ' + esc(s.area) +
      '<br>بنزين: ' + STATUS_LABELS[s.petrol.status] + ' • جاز: ' + STATUS_LABELS[s.diesel.status] +
      '<br><a href="' + stationHash(s) + '">التفاصيل</a>');
    marker.on('click', function () { state.selectedId = s.id; });
  });
  if (state.userLocation) {
    points.push([state.userLocation.lat, state.userLocation.lng]);
    L.circleMarker([state.userLocation.lat, state.userLocation.lng], {
      radius: 8, color: '#fff', weight: 3, fillColor: '#2563eb', fillOpacity: 1
    }).addTo(leafletMap).bindPopup('موقعك');
  }
  if (points.length) leafletMap.fitBounds(points, { padding: [36, 36] });
  else leafletMap.setView([15.6, 32.53], 11);
  setTimeout(function () { if (leafletMap) leafletMap.invalidateSize(); }, 60);
}

// ---------- تفاصيل طرمبة ----------
function renderStationDetails(id) {
  var s = BatroliData.getStation(state.stations, id);
  if (!s) {
    document.getElementById('page').innerHTML = '<main class="content">' + pageHeadHtml('الطرمبة') +
      '<div class="empty-state"><p>الطرمبة دي ما موجودة.</p></div></main>';
    bindBack();
    return;
  }
  var fuelPanels = ['petrol', 'diesel'].map(function (fuel) {
    var info = s[fuel];
    return '<div class="fuel-price selected"><span class="fuel-name">' + ICONS.fuel + ' ' +
      FUEL_LABELS[fuel] + '</span><strong>' +
      (info.pricePerLitre != null
        ? formatPrice(info.pricePerLitre) + ' <small>ج.س/لتر</small>'
        : '<small>السعر غير متوفر</small>') + '</strong>' +
      '<span class="mini-status ' + info.status + '">' + STATUS_LABELS[info.status] + '</span></div>';
  }).join('');
  var services = (s.services && s.services.length)
    ? '<div class="chip-row">' + s.services.map(function (x) {
        return '<span class="chip static">' + esc(x) + '</span>';
      }).join('') + '</div>'
    : '<p class="muted">ما في خدمات مسجلة.</p>';

  document.getElementById('page').innerHTML = '<main class="content">' +
    pageHeadHtml('تفاصيل الطرمبة') +
    '<section class="detail-hero">' +
      '<svg class="detail-hero-art" viewBox="0 0 400 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
      '<rect width="400" height="200" fill="#bae6fd"/><rect y="140" width="400" height="60" fill="#14532d"/>' +
      '<polygon points="60,80 340,58 378,88 98,108" fill="#16a34a"/>' +
      '<g fill="#f8fafc"><rect x="120" y="106" width="12" height="44"/><rect x="200" y="100" width="12" height="50"/><rect x="284" y="94" width="12" height="56"/></g>' +
      '<g><rect x="146" y="116" width="20" height="34" rx="3" fill="#0b5d3b"/><rect x="228" y="112" width="20" height="38" rx="3" fill="#0b5d3b"/></g></svg>' +
      '<div class="detail-hero-text"><h2>' + esc(s.name) + '</h2>' +
      '<p>' + ICONS.pin + ' ' + esc(s.city) + ' – ' + esc(s.address || s.area) +
      ' • ' + formatDistance(distanceOf(s)) + '</p></div></section>' +
    '<section class="panel"><h2>حالة الوقود</h2><div class="fuel-prices">' + fuelPanels + '</div>' +
      '<p class="detail-line"><span class="operating-badge ' + s.operatingStatus + '">' +
        OPERATING_LABELS[s.operatingStatus] + '</span>' +
        '<span>' + ICONS.clock + ' ساعات العمل: ' + esc(s.hours || '—') + '</span>' +
        '<span>آخر تحديث: ' + esc(s.updatedAt) + '</span></p></section>' +
    '<section class="panel"><h2>الخدمات</h2>' + services + '</section>' +
    '<div class="stations-map-wrap"><div class="stations-map" id="detailMap" style="height:280px"></div>' +
      '</div><div id="mapFallback"></div>' +
    '<div class="action-row">' +
      '<a class="search-btn action-main" href="' + directionsUrl(s) + '" target="_blank" rel="noreferrer">' +
        ICONS.nav + ' بدء الملاحة</a>' +
      (s.phone ? '<a class="secondary-btn" href="tel:' + esc(s.phone) + '">اتصال</a>' : '') +
      (s.whatsapp ? '<a class="secondary-btn" href="https://wa.me/' +
        esc(String(s.whatsapp).replace(/[^0-9]/g, '')) + '" target="_blank" rel="noreferrer">واتساب</a>' : '') +
      '<button type="button" class="secondary-btn" id="shareBtn">' + ICONS.share + ' مشاركة</button>' +
    '</div></main>';

  bindBack();
  document.getElementById('shareBtn').addEventListener('click', function () {
    var text = s.name + ' — بنزين: ' + STATUS_LABELS[s.petrol.status] +
      '، جاز: ' + STATUS_LABELS[s.diesel.status] + ' (بترولي)';
    if (navigator.share) {
      navigator.share({ title: 'بترولي', text: text, url: window.location.href }).catch(function () {});
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(text + ' ' + window.location.href).then(function () {
        showToast('نسخنا رابط الطرمبة، الصقه وشاركه');
      });
    } else {
      showToast('المشاركة ما متاحة في المتصفح ده');
    }
  });
  if (typeof L !== 'undefined') {
    if (leafletMap) { leafletMap.remove(); leafletMap = null; }
    leafletMap = L.map('detailMap', { scrollWheelZoom: false }).setView([s.lat, s.lng], 14);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap'
    }).addTo(leafletMap);
    L.marker([s.lat, s.lng], { icon: pinIcon(mainStatusOf(s, 'both'), true) })
      .addTo(leafletMap).bindPopup(esc(s.name));
    setTimeout(function () { if (leafletMap) leafletMap.invalidateSize(); }, 60);
  } else {
    document.getElementById('mapFallback').innerHTML =
      '<div class="map-fallback"><p>الخريطة ما اتحملت — تأكد من الإنترنت.</p></div>';
  }
}

// ---------- عن بترولي ----------
function renderAbout() {
  var statusList = ['available', 'limited', 'unconfirmed', 'unavailable'].map(function (s) {
    return '<li><span class="mini-status ' + s + '">' + STATUS_LABELS[s] + '</span></li>';
  }).join('');
  document.getElementById('page').innerHTML = '<main class="content">' +
    pageHeadHtml('عن بترولي') +
    '<section class="panel about-panel"><h2>' + ICONS.fuel + ' بترولي شنو؟</h2>' +
      '<p>بترولي منصة بسيطة بتساعدك تلقى أقرب طرمبة فيها بنزين أو جاز متوفر، من غير ما تلف وتسأل. بتفتح التطبيق وتستخدمه طوالي، ما محتاج حساب ولا تسجيل دخول.</p></section>' +
    '<section class="panel about-panel"><h2>' + ICONS.pin + ' حالات التوفر بتشتغل كيف؟</h2>' +
      '<p>كل طرمبة عندها حالة منفصلة للبنزين وحالة للجاز، وبتتحدث مع آخر تحديث:</p>' +
      '<ul class="about-status-list">' + statusList + '</ul>' +
      '<p>الترتيب بيخلي الطرمبات المتوفر فيها الوقود أول، وبعدها الأقرب ليك لو حددت موقعك.</p></section>' +
    '<section class="panel about-panel"><h2>' + ICONS.map + ' ابدأ من وين؟</h2>' +
      '<div class="action-row">' +
      '<button type="button" class="search-btn action-main" id="aboutStations">شوف الطرمبات</button>' +
      '<button type="button" class="secondary-btn" id="aboutMap">افتح الخريطة</button></div></section>' +
    '<section class="panel about-panel"><h2>تواصل معانا</h2>' +
      '<p>عندك ملاحظة أو عايز تضيف طرمبتك؟ راسلنا واتساب:</p>' +
      '<a class="search-btn action-main about-wa" href="https://wa.me/249903670585" target="_blank" rel="noreferrer">واتساب: 0903670585</a></section>' +
    '</main>';
  bindBack();
  document.getElementById('aboutStations').addEventListener('click', function () {
    state.search.view = 'list'; navigate('#/stations');
  });
  document.getElementById('aboutMap').addEventListener('click', function () {
    state.search.view = 'map'; navigate('#/map');
  });
}

// ---------- لوحة صاحب الطرمبة (#/owner بس) ----------
function statusOptions(current) {
  return ['available', 'limited', 'unconfirmed', 'unavailable'].map(function (s) {
    return '<option value="' + s + '"' + (s === current ? ' selected' : '') + '>' +
      STATUS_LABELS[s] + '</option>';
  }).join('');
}
function operatingOptions(current) {
  return ['open', 'crowded', 'closed'].map(function (s) {
    return '<option value="' + s + '"' + (s === current ? ' selected' : '') + '>' +
      OPERATING_LABELS[s] + '</option>';
  }).join('');
}
var ownerSelectedId = null;
function renderOwner(ownerSlug) {
  var profileId = state.profile ? state.profile.id : '';
  var isAdmin = state.profile && state.profile.role === 'admin';
  var mine;
  if (ownerSlug) {
    var target = BatroliData.getStation(state.stations, ownerSlug);
    if (!target) {
      document.getElementById('page').innerHTML = '<main class="content">' +
        pageHeadHtml('لوحة صاحب الطرمبة') + logoutButtonHtml() +
        '<div class="empty-state"><p>الطرمبة دي ما موجودة، تأكد من الرابط.</p></div></main>';
      bindBack(); bindLogout();
      return;
    }
    if (!isAdmin && target.ownerId !== profileId) {
      document.getElementById('page').innerHTML = '<main class="content">' +
        pageHeadHtml('لوحة صاحب الطرمبة') + logoutButtonHtml() +
        '<div class="empty-state"><p>الطرمبة دي ما مربوطة بحسابك. كل صاحب طرمبة بيدخل بحسابه وبيشوف طرمبته بس. لو دي طرمبتك، خلي الإدارة تربطها بحسابك من لوحة الإدارة.</p></div></main>';
      bindBack(); bindLogout();
      return;
    }
    mine = [target];
    ownerSelectedId = target.id;
  } else {
    // كل صاحب يشوف طرمباته بس — حتى الأدمن هنا ما بيشوف الكل، الكل في #/admin
    mine = BatroliData.getOwnerStations(state.stations, profileId);
  }
  if (!mine.find(function (s) { return s.id === ownerSelectedId; })) {
    ownerSelectedId = mine.length ? mine[0].id : null;
  }
  var s = mine.find(function (x) { return x.id === ownerSelectedId; });
  var tabs = mine.map(function (x) {
    return '<button type="button" class="chip' + (x.id === ownerSelectedId ? ' active' : '') +
      '" data-owner-tab="' + x.id + '">' + esc(x.name) + '</button>';
  }).join('');

  var body = '';
  if (s) {
    var fuels = ['petrol', 'diesel'].map(function (fuel) {
      return '<div class="owner-fuel"><h3>' + FUEL_LABELS[fuel] + '</h3>' +
        '<div class="field-group"><label for="ownerStatus-' + fuel + '">الحالة</label>' +
        '<select id="ownerStatus-' + fuel + '" data-owner-status="' + fuel + '">' +
          statusOptions(s[fuel].status) + '</select></div>' +
        '<div class="field-group"><label for="ownerPrice-' + fuel + '">السعر (ج.س/لتر)</label>' +
        '<div class="price-row"><input id="ownerPrice-' + fuel + '" type="number" min="0" inputmode="numeric" ' +
          'data-owner-price="' + fuel + '" value="' +
          (s[fuel].pricePerLitre != null ? s[fuel].pricePerLitre : '') + '" />' +
        '<button type="button" class="secondary-btn price-save-btn" data-owner-save-price="' + fuel + '">حفظ السعر</button>' +
        '</div></div></div>';
    }).join('');
    body = '<section class="panel"><div class="panel-head"><h2>' + esc(s.name) + '</h2>' +
      '<span class="operating-badge ' + s.operatingStatus + '">' + OPERATING_LABELS[s.operatingStatus] + '</span></div>' +
      '<p class="muted">' + esc(s.city) + ' – ' + esc(s.address || s.area) +
      ' • آخر تحديث: ' + esc(s.updatedAt) + '</p>' +
      (s.photoUrl ? '<img class="station-photo" src="' + esc(s.photoUrl) + '" alt="" />'
        : '<div class="photo-placeholder">ما في صورة للطرمبة لسه — أضف رابط صورة تحت</div>') +
      '<div class="field-group operating-group"><label for="ownerOperating">حالة التشغيل</label>' +
        '<select id="ownerOperating">' + operatingOptions(s.operatingStatus) + '</select></div>' +
      fuels + '</section>' +
      '<section class="panel"><h2>بيانات الطرمبة</h2><form class="form" id="ownerForm">' +
      '<label>ساعات العمل<input id="oHours" value="' + esc(s.hours) + '" placeholder="مثال: ٢٤ ساعة" /></label>' +
      '<label>رقم الهاتف<input id="oPhone" type="tel" value="' + esc(s.phone) + '" placeholder="09xxxxxxxx" /></label>' +
      '<label>رقم الواتساب<input id="oWhatsapp" type="tel" value="' + esc(s.whatsapp) + '" placeholder="2499xxxxxxxx" /></label>' +
      '<label>الخدمات (افصل بينها بفاصلة)<input id="oServices" value="' +
        esc((s.services || []).join('، ')) + '" placeholder="زيوت، غسيل سيارات" /></label>' +
      '<label>رابط صورة الطرمبة<input id="oPhoto" type="url" value="' + esc(s.photoUrl) +
        '" placeholder="https://..." /></label>' +
      '<label>أو ارفع صورة من جهازك<input id="oPhotoFile" type="file" accept="image/*" /></label>' +
      '<button type="submit" class="search-btn action-main">حفظ البيانات</button>' +
      '</form></section>' +
      '<p class="muted">أي تغيير هنا بيظهر طوالي في الرئيسية والطرمبات والخريطة وتفاصيل الطرمبة، ووقت آخر تحديث بيتجدد براهو.</p>';
  }

  document.getElementById('page').innerHTML = '<main class="content">' +
    pageHeadHtml('لوحة صاحب الطرمبة') +
    logoutButtonHtml() +
    (mine.length
      ? '<fieldset class="filter-group"><legend>طرمباتك</legend><div class="chip-row">' + tabs + '</div></fieldset>' + body
      : '<div class="empty-state"><p>ما في طرمبات مربوطة بحسابك هسع. الإدارة لازم تختار حسابك صاحباً للطرمبة من لوحة الإدارة، وبعدها حتظهر ليك هنا برابطها الخاص.</p></div>') +
    '</main>';
  bindBack(); bindLogout();
  if (!s) return;

  document.querySelectorAll('[data-owner-tab]').forEach(function (btn) {
    btn.addEventListener('click', function () { ownerSelectedId = btn.dataset.ownerTab;
      var st = BatroliData.getStation(state.stations, ownerSelectedId);
      if (st) navigate(ownerHash(st)); else renderOwner(); });
  });
  async function update(fields, message) {
    try {
      await BatroliData.updateStationFields(s, fields);
      await reloadStations();
      showToast(message);
    } catch (e) { showToast('ما اتحفظ: ' + e.message); }
    renderOwner(ownerSlug);
  }
  document.getElementById('ownerOperating').addEventListener('change', function (e) {
    update({ operatingStatus: e.target.value }, 'اتحدثت حالة تشغيل ' + s.name);
  });
  document.querySelectorAll('[data-owner-status]').forEach(function (sel) {
    sel.addEventListener('change', function () {
      var fuel = sel.dataset.ownerStatus;
      var fields = {};
      fields[fuel] = { status: sel.value, pricePerLitre: s[fuel].pricePerLitre };
      update(fields, 'اتحدثت حالة ' + FUEL_LABELS[fuel] + ' في ' + s.name);
    });
  });
  document.querySelectorAll('[data-owner-save-price]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var fuel = btn.dataset.ownerSavePrice;
      var input = document.querySelector('[data-owner-price="' + fuel + '"]');
      var value = Number(input.value);
      if (!input.value || isNaN(value) || value < 0) { showToast('اكتب سعر صحيح أول'); return; }
      var fields = {};
      fields[fuel] = { status: s[fuel].status, pricePerLitre: value };
      update(fields, 'اتحفظ سعر ' + FUEL_LABELS[fuel] + ' في ' + s.name);
    });
  });
  document.getElementById('oPhotoFile').addEventListener('change', function (e) {
    var file = e.target.files[0];
    if (!file) return;
    showToast('بنرفع الصورة...');
    BatroliData.uploadPhoto(file).then(function (url) {
      document.getElementById('oPhoto').value = url;
      showToast('اترفعت الصورة، اضغط حفظ البيانات');
    }).catch(function (e) { showToast('رفع الصورة فشل: ' + e.message); });
  });
  document.getElementById('ownerForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var val = function (id) { return document.getElementById(id).value.trim(); };
    update({
      hours: val('oHours'), phone: val('oPhone'), whatsapp: val('oWhatsapp'),
      services: val('oServices').split(/[،,]/).map(function (x) { return x.trim(); }).filter(Boolean),
      photoUrl: val('oPhoto')
    }, 'اتحفظت بيانات ' + s.name);
  });
}

// ---------- لوحة الإدارة (#/admin بس) ----------
function ownerNameOf(ownerId) {
  if (!ownerId) return 'بدون صاحب — اربطها بحساب صاحبها من التعديل';
  var p = state.profiles.find(function (x) { return x.id === ownerId; });
  if (!p) return 'حساب مربوط (' + String(ownerId).slice(0, 8) + ')';
  return (p.name || 'صاحب طرمبة') + ' (' + (p.role === 'admin' ? 'إدارة' : 'صاحب طرمبة') + ')';
}
var editingId = null;
var adminQuery = '';
var adminMap = null;
function renderAdmin() {
  if (!state.profilesLoaded && !state.profilesLoading) {
    state.profilesLoading = true;
    BatroliData.getProfiles().then(function (profiles) {
      state.profiles = profiles; state.profilesLoaded = true; state.profilesLoading = false;
      if (routeFromHash().page === 'admin') renderAdmin();
    }).catch(function () {
      state.profilesLoaded = true; state.profilesLoading = false;
    });
  }
  var stations = state.stations;
  var stats = {
    total: stations.length,
    petrol: stations.filter(function (s) { return s.petrol.status === 'available'; }).length,
    diesel: stations.filter(function (s) { return s.diesel.status === 'available'; }).length,
    closed: stations.filter(function (s) { return s.operatingStatus === 'closed'; }).length,
    featured: stations.filter(function (s) { return s.featured; }).length
  };
  var editing = editingId ? BatroliData.getStation(stations, editingId) : null;
  var q = adminQuery.trim();
  var visible = stations.filter(function (s) {
    return !q || s.name.includes(q) || s.area.includes(q) || s.city.includes(q);
  });

  var items = visible.map(function (s) {
    return '<li class="simple-item"><div><strong>' + esc(s.name) + '</strong>' +
      (s.featured ? ' <span class="featured-badge">مميزة</span>' : '') +
      '<p class="muted small">' + esc(s.city) + ' – ' + esc(s.address || s.area) + '</p>' +
      '<p class="muted small">بنزين: ' + STATUS_LABELS[s.petrol.status] +
      ' • جاز: ' + STATUS_LABELS[s.diesel.status] + ' • ' + OPERATING_LABELS[s.operatingStatus] +
      ' • آخر تحديث: ' + esc(s.updatedAt) + '</p>' +
      '<p class="muted small">صاحب الطرمبة: ' + esc(ownerNameOf(s.ownerId)) +
      ' • رابط صاحبها: <span dir="ltr">#/' + esc(stationSlug(s)) + '</span></p></div>' +
      '<div class="action-row small-actions">' +
      '<button type="button" class="text-btn" data-admin-open="' + esc(stationSlug(s)) + '">عرض</button>' +
      '<button type="button" class="text-btn" data-copy-owner-link="' + s.id + '">نسخ رابط صاحبها</button>' +
      '<button type="button" class="text-btn" data-admin-edit="' + s.id + '">تعديل</button>' +
      '<button type="button" class="text-btn" data-admin-duplicate="' + s.id + '">نسخ</button>' +
      '<button type="button" class="text-btn danger" data-admin-delete="' + s.id + '">حذف</button>' +
      '</div></li>';
  }).join('');

  function field(label, id, value, type, attrs) {
    return '<label>' + label + '<input id="' + id + '" type="' + (type || 'text') +
      '" value="' + esc(value == null ? '' : value) + '" ' + (attrs || '') + ' /></label>';
  }
  var e = editing || {};
  var form = '<section class="panel"><h2>' + (editing ? 'تعديل: ' + esc(editing.name) : 'إضافة طرمبة جديدة') + '</h2>' +
    '<form class="form" id="adminForm">' +
    field('اسم الطرمبة *', 'fName', e.name) +
    field('المنطقة / الحي *', 'fArea', e.area) +
    field('المدينة *', 'fCity', editing ? e.city : 'الخرطوم') +
    field('العنوان التفصيلي', 'fAddress', e.address, 'text', 'placeholder="الشارع، أقرب علامة"') +
    '<div class="form-row">' +
      field('خط العرض (lat) *', 'fLat', editing ? e.lat : 15.6, 'number', 'step="any"') +
      field('خط الطول (lng) *', 'fLng', editing ? e.lng : 32.53, 'number', 'step="any"') +
    '</div>' +
    '<div class="stations-map-wrap"><div class="stations-map" id="adminPickMap" style="height:240px"></div>' +
      '<span class="map-demo-tag">اضغط على الخريطة لاختيار الموقع</span></div>' +
    '<button type="button" class="secondary-btn" id="adminGps">استخدم موقعي الحالي للإحداثيات</button>' +
    field('رقم الهاتف', 'fPhone', e.phone, 'tel', 'placeholder="09xxxxxxxx"') +
    field('رقم الواتساب', 'fWhatsapp', e.whatsapp, 'tel', 'placeholder="2499xxxxxxxx"') +
    field('ساعات العمل', 'fHours', editing ? e.hours : '٦ صباحاً – ١٠ مساءً') +
    field('الخدمات (افصل بينها بفاصلة)', 'fServices',
      (e.services || []).join('، '), 'text', 'placeholder="زيوت، غسيل سيارات"') +
    field('رابط صورة الطرمبة', 'fPhoto', e.photoUrl, 'url', 'placeholder="https://..."') +
    '<label>صاحب الطرمبة (حساب الدخول الخاص بيها)<select id="fOwner">' +
      '<option value="">بدون صاحب</option>' +
      state.profiles.map(function (pr) {
        return '<option value="' + esc(pr.id) + '"' +
          (e.ownerId === pr.id ? ' selected' : '') + '>' +
          esc(pr.name || 'صاحب طرمبة') + ' — ' +
          (pr.role === 'admin' ? 'إدارة' : 'صاحب طرمبة') +
          ' (' + esc(String(pr.id).slice(0, 8)) + ')</option>';
      }).join('') +
      (e.ownerId && !state.profiles.find(function (pr) { return pr.id === e.ownerId; })
        ? '<option value="' + esc(e.ownerId) + '" selected>حساب مربوط (' +
          esc(String(e.ownerId).slice(0, 8)) + ')</option>' : '') +
      '</select></label>' +
    '<div class="owner-account-box"><h3>حساب صاحب الطرمبة</h3>' +
    '<p class="muted small">إنشاء الطرمبة وحساب صاحبها من الإدارة بس. لو صاحب الطرمبة ما عندو حساب، املأ اسمه وبريده وكلمة مرور من عندك واضغط الزر — بيتنشئ حسابه وبيتربط بالطرمبة دي، وانت بتفضل داخل بحساب الإدارة. بعدها ارسل ليهو رابط طرمبته القصير مع البريد وكلمة المرور. لو الحساب موجود أصلاً، اختره من قائمة «صاحب الطرمبة» فوق بدل إنشاء حساب جديد.</p>' +
    field('اسم صاحب الطرمبة', 'fOwnerName', '', 'text', 'autocomplete="off"') +
    field('بريد صاحب الطرمبة', 'fOwnerEmail', '', 'email', 'autocomplete="off" dir="ltr" placeholder="owner@example.com"') +
    field('كلمة مرور صاحب الطرمبة', 'fOwnerPassword', '', 'password',
      'autocomplete="new-password" placeholder="٦ حروف على الأقل"') +
    '<button type="button" class="secondary-btn" id="createOwnerBtn">إنشاء حساب الصاحب وربطه</button>' +
    '<p class="muted small" id="ownerAccountMsg" hidden></p></div>' +
    field('رابط الطرمبة (slug) — آخر الرابط', 'fSlug', e.slug, 'text',
      'placeholder="مثال: 1 — خليه فاضي ويتعمل رقم تلقائياً" dir="ltr"') +
    (editing ? '<p class="muted small">رابط صاحب الطرمبة: <span dir="ltr">#/' +
      esc(stationSlug(editing)) + '</span> — انسخه من زر «نسخ رابط صاحبها» في القائمة تحت وارسله لصاحبها، بيدخل بحسابه هو بس.</p>' : '') +
    '<label>حالة التشغيل<select id="fOperating">' +
      operatingOptions(editing ? e.operatingStatus : 'open') + '</select></label>' +
    '<div class="form-row">' +
      '<label>حالة البنزين<select id="fPetrolStatus">' +
        statusOptions(editing ? e.petrol.status : 'available') + '</select></label>' +
      field('سعر البنزين (ج.س/لتر)', 'fPetrolPrice',
        editing && e.petrol.pricePerLitre, 'number', 'min="0"') +
    '</div>' +
    '<div class="form-row">' +
      '<label>حالة الجاز<select id="fDieselStatus">' +
        statusOptions(editing ? e.diesel.status : 'available') + '</select></label>' +
      field('سعر الجاز (ج.س/لتر)', 'fDieselPrice',
        editing && e.diesel.pricePerLitre, 'number', 'min="0"') +
    '</div>' +
    '<label class="toggle-row"><input type="checkbox" id="fFeatured"' +
      (e.featured ? ' checked' : '') + ' /> طرمبة مميزة (تظهر أول وبشارة مميزة)</label>' +
    '<p class="form-error" id="adminError" hidden></p>' +
    '<div class="action-row"><button type="submit" class="search-btn action-main">' +
      (editing ? 'حفظ التعديل' : 'إضافة الطرمبة') + '</button>' +
    (editing ? '<button type="button" class="secondary-btn" id="cancelEdit">إلغاء</button>' : '') +
    '</div></form></section>';

  document.getElementById('page').innerHTML = '<main class="content">' +
    pageHeadHtml('لوحة الإدارة') +
    logoutButtonHtml() +
    '<div class="stats-grid">' +
      '<div class="stat-card"><strong>' + stats.total + '</strong><span>كل الطرمبات</span></div>' +
      '<div class="stat-card"><strong>' + stats.petrol + '</strong><span>بنزين متوفر</span></div>' +
      '<div class="stat-card"><strong>' + stats.diesel + '</strong><span>جاز متوفر</span></div>' +
      '<div class="stat-card"><strong>' + stats.closed + '</strong><span>مغلقة</span></div>' +
      '<div class="stat-card"><strong>' + stats.featured + '</strong><span>مميزة</span></div>' +
    '</div>' + form +
    '<section class="panel"><h2>الطرمبات (' + visible.length + ')</h2>' +
      '<form class="search-bar" id="adminSearchForm"><span class="search-icon">' + ICONS.search + '</span>' +
      '<input id="adminQuery" type="search" placeholder="ابحث بالاسم أو المنطقة أو المدينة..." value="' +
      esc(adminQuery) + '" /></form>' +
      (visible.length ? '<ul class="simple-list">' + items + '</ul>'
        : '<div class="empty-state"><p>ما في طرمبات مطابقة لبحثك.</p></div>') +
    '</section>' +
    '<section class="panel"><h2>البيانات</h2>' +
      '<div class="action-row">' +
      '<button type="button" class="secondary-btn" id="exportJson">تصدير JSON</button>' +
      '<label class="secondary-btn file-btn">استيراد JSON' +
      '<input type="file" id="importJson" accept="application/json,.json" hidden /></label>' +
      '<button type="button" class="secondary-btn" id="seedDemo">زرع ٨ طرمبات تجريبية للتجربة</button>' +
      '</div><p class="muted small">الزرع بيضيف طرمبات تجريبية في قاعدة البيانات عشان تجرّب، احذفها بعدين من القائمة فوق. الاستيراد بيضيف طرمبات الملف للبيانات الحالية.</p></section>' +
    '</main>';
  bindBack(); bindLogout();
  initAdminPickMap(editing);

  var searchInput = document.getElementById('adminQuery');
  searchInput.addEventListener('input', function () {
    adminQuery = searchInput.value;
    var pos = searchInput.selectionStart;
    renderAdmin();
    var again = document.getElementById('adminQuery');
    again.focus(); again.setSelectionRange(pos, pos);
  });
  document.getElementById('adminSearchForm').addEventListener('submit', function (ev) { ev.preventDefault(); });

  document.querySelectorAll('[data-admin-open]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      navigate('#/station/' + encodeURIComponent(btn.dataset.adminOpen));
    });
  });
  document.querySelectorAll('[data-copy-owner-link]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var st = BatroliData.getStation(state.stations, btn.dataset.copyOwnerLink);
      if (st) copyText(fullHashUrl(ownerHash(st)), 'اتنسخ رابط صاحب ' + st.name);
    });
  });
  document.querySelectorAll('[data-admin-edit]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      editingId = btn.dataset.adminEdit;
      renderAdmin();
      document.getElementById('adminForm').scrollIntoView({ behavior: 'smooth' });
    });
  });
  document.querySelectorAll('[data-admin-duplicate]').forEach(function (btn) {
    btn.addEventListener('click', async function () {
      try {
        var src = BatroliData.getStation(state.stations, btn.dataset.adminDuplicate);
        await BatroliData.duplicateStation(src);
        await reloadStations();
        showToast('اتعملت نسخة من الطرمبة، عدّلها براحتك');
      } catch (e) { showToast('النسخ فشل: ' + e.message); }
      renderAdmin();
    });
  });
  document.querySelectorAll('[data-admin-delete]').forEach(function (btn) {
    btn.addEventListener('click', async function () {
      var s = BatroliData.getStation(state.stations, btn.dataset.adminDelete);
      if (!window.confirm('تحذف «' + s.name + '» نهائياً؟')) return;
      try {
        await BatroliData.deleteStation(s.id);
        await reloadStations();
        if (editingId === s.id) editingId = null;
        showToast('اتحذفت ' + s.name);
      } catch (e) { showToast('الحذف فشل: ' + e.message); }
      renderAdmin();
    });
  });
  var cancel = document.getElementById('cancelEdit');
  if (cancel) cancel.addEventListener('click', function () { editingId = null; renderAdmin(); });
  document.getElementById('seedDemo').addEventListener('click', async function () {
    if (!window.confirm('نزرع ٨ طرمبات تجريبية في قاعدة البيانات للتجربة؟')) return;
    try {
      await BatroliData.seedDemo();
      await reloadStations();
      showToast('اتزرعت الطرمبات التجريبية');
    } catch (e) { showToast('الزرع فشل: ' + e.message); }
    renderAdmin();
  });
  document.getElementById('exportJson').addEventListener('click', function () {
    var blob = new Blob([BatroliData.exportJSON(state.stations)], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'batroli-stations.json';
    a.click();
    URL.revokeObjectURL(a.href);
    showToast('اتصدّرت بيانات الطرمبات JSON');
  });
  document.getElementById('importJson').addEventListener('change', function (ev) {
    var file = ev.target.files[0];
    if (!file) return;
    var reader = new FileReader();
    reader.onload = async function () {
      try {
        var list = BatroliData.parseImport(String(reader.result));
        if (!window.confirm('نضيف ' + list.length + ' طرمبة من الملف لقاعدة البيانات؟')) return;
        for (var i = 0; i < list.length; i++) await BatroliData.saveStation(list[i], true);
        await reloadStations();
        editingId = null;
        showToast('اتستوردت البيانات بنجاح');
        renderAdmin();
      } catch (err) {
        showToast('الاستيراد فشل: ' + err.message);
      }
    };
    reader.readAsText(file);
  });
  document.getElementById('adminGps').addEventListener('click', function () {
    if (!('geolocation' in navigator)) { showToast('المتصفح ما بيدعم تحديد الموقع'); return; }
    navigator.geolocation.getCurrentPosition(function (pos) {
      document.getElementById('fLat').value = pos.coords.latitude.toFixed(6);
      document.getElementById('fLng').value = pos.coords.longitude.toFixed(6);
      showToast('اتملت الإحداثيات من موقعك');
      initAdminPickMap(null);
    }, function () { showToast('ما قدرنا نحدد موقعك، اختر من الخريطة'); });
  });
  document.getElementById('createOwnerBtn').addEventListener('click', async function () {
    var btn = document.getElementById('createOwnerBtn');
    var msg = document.getElementById('ownerAccountMsg');
    var ownerName = document.getElementById('fOwnerName').value.trim();
    var ownerEmail = document.getElementById('fOwnerEmail').value.trim().toLowerCase();
    var ownerPassword = document.getElementById('fOwnerPassword').value;
    function showMsg(text, isError) {
      msg.textContent = text;
      msg.hidden = false;
      msg.classList.toggle('owner-account-error', !!isError);
    }
    if (!ownerName) return showMsg('اكتب اسم صاحب الطرمبة أول.', true);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(ownerEmail)) {
      return showMsg('اكتب بريد صحيح لصاحب الطرمبة.', true);
    }
    if (ownerEmail === ADMIN_EMAIL) {
      return showMsg('ده بريد الإدارة الرئيسي، ما بينفع يكون حساب صاحب طرمبة. اكتب بريد صاحب الطرمبة نفسه.', true);
    }
    if (ownerPassword.length < 6) {
      return showMsg('كلمة المرور لازم تكون ٦ حروف على الأقل.', true);
    }
    btn.disabled = true;
    btn.textContent = 'بننشئ الحساب...';
    try {
      var created = await BatroliData.createOwnerAccount(ownerEmail, ownerPassword, ownerName);
      // الحساب الجديد يظهر في قائمة أصحاب الطرمبات ويتختار طوالي،
      // من غير إعادة رسم النموذج عشان بيانات الطرمبة المكتوبة ما تضيع
      if (!state.profiles.find(function (pr) { return pr.id === created.userId; })) {
        state.profiles.push({ id: created.userId, name: ownerName, role: 'owner' });
      }
      var select = document.getElementById('fOwner');
      var option = select.querySelector('option[value="' + created.userId + '"]');
      if (!option) {
        option = document.createElement('option');
        option.value = created.userId;
        option.textContent = ownerName + ' — صاحب طرمبة (' + created.userId.slice(0, 8) + ')';
        select.appendChild(option);
      }
      select.value = created.userId;
      document.getElementById('fOwnerPassword').value = '';
      var confirmNote = created.needsConfirmation
        ? ' ملحوظة: تأكيد البريد مفعّل في Supabase، فصاحب الطرمبة لازم يأكد بريده من رسالة التأكيد قبل أول دخول — أو اقفل «Confirm email» من Supabase ثم Authentication عشان يدخل طوالي بكلمة المرور دي.'
        : '';
      if (editing) {
        // طرمبة موجودة: الربط بيتحفظ في قاعدة البيانات طوالي
        await BatroliData.setStationOwner(editing.id, created.userId);
        editing.ownerId = created.userId;
        await reloadStations();
        showMsg('اتعمل حساب ' + ownerName + ' واتربط بـ' + editing.name + '. ارسل ليهو رابط طرمبته القصير مع البريد وكلمة المرور، وحيشوف طرمبته هو بس.' + confirmNote, false);
        showToast('اتعمل حساب صاحب الطرمبة واتربط بيها');
      } else {
        showMsg('اتعمل حساب ' + ownerName + ' واتختار صاحباً للطرمبة. اضغط «إضافة الطرمبة» تحت عشان يتحفظ الربط، وبعدها انسخ رابط صاحبها من القائمة وارسله ليهو مع البريد وكلمة المرور.' + confirmNote, false);
        showToast('اتعمل حساب صاحب الطرمبة');
      }
    } catch (e) {
      showMsg(e.message, true);
    }
    btn.disabled = false;
    btn.textContent = 'إنشاء حساب الصاحب وربطه';
  });
  document.getElementById('adminForm').addEventListener('submit', async function (ev) {
    ev.preventDefault();
    var val = function (id) { return document.getElementById(id).value.trim(); };
    var name = val('fName'), area = val('fArea'), city = val('fCity');
    var lat = Number(val('fLat')), lng = Number(val('fLng'));
    var error = document.getElementById('adminError');
    function fail(msg) { error.textContent = msg; error.hidden = false; }
    if (!name || !area || !city) return fail('املأ اسم الطرمبة والمنطقة والمدينة.');
    if (isNaN(lat) || lat < -90 || lat > 90 || isNaN(lng) || lng < -180 || lng > 180) {
      return fail('الإحداثيات ما صحيحة — اختر الموقع من الخريطة أو اكتب أرقام صحيحة.');
    }
    var petrolPrice = val('fPetrolPrice') === '' ? undefined : Number(val('fPetrolPrice'));
    var dieselPrice = val('fDieselPrice') === '' ? undefined : Number(val('fDieselPrice'));
    if ((petrolPrice != null && (isNaN(petrolPrice) || petrolPrice < 0)) ||
        (dieselPrice != null && (isNaN(dieselPrice) || dieselPrice < 0))) {
      return fail('الأسعار لازم تكون أرقام موجبة أو فاضية.');
    }
    var ownerId = val('fOwner');
    var slug = val('fSlug').toLowerCase();
    if (slug && !/^[a-z0-9][a-z0-9-]*$/.test(slug)) {
      return fail('رابط الطرمبة لازم يكون حروف إنجليزية صغيرة وأرقام وشرطات بس، أو خليه فاضي.');
    }
    if (slug && state.stations.some(function (x) {
      return stationSlug(x) === slug && (!editing || x.id !== editing.id);
    })) {
      return fail('الرابط ده مستخدم لطرمبة تانية، اختر رابط مختلف.');
    }
    if (!slug) {
      // من غير أسماء: رقم تلقائي ما مستخدم، زي #/1 و#/2
      if (editing && editing.slug) {
        slug = editing.slug;
      } else {
        var used = state.stations.map(function (x) { return stationSlug(x); });
        var n = 1;
        while (used.indexOf(String(n)) !== -1) n++;
        slug = String(n);
      }
    }
    var station = {
      id: editing ? editing.id : '',
      name: name, area: area, city: city, address: val('fAddress') || area,
      lat: lat, lng: lng,
      demoDistanceKm: editing ? editing.demoDistanceKm : 5,
      operatingStatus: val('fOperating'),
      petrol: { status: val('fPetrolStatus'), pricePerLitre: petrolPrice },
      diesel: { status: val('fDieselStatus'), pricePerLitre: dieselPrice },
      hours: val('fHours'),
      services: val('fServices').split(/[،,]/).map(function (x) { return x.trim(); }).filter(Boolean),
      phone: val('fPhone'), whatsapp: val('fWhatsapp'), photoUrl: val('fPhoto'),
      featured: document.getElementById('fFeatured').checked,
      ownerId: ownerId, slug: slug
    };
    try {
      await BatroliData.saveStation(station, !editing);
      await reloadStations();
      showToast(editing ? 'اتحفظ تعديل ' + name : 'اتضافت ' + name);
      editingId = null;
    } catch (e) { return fail('الحفظ فشل: ' + e.message); }
    renderAdmin();
  });
}
function initAdminPickMap(editing) {
  var el = document.getElementById('adminPickMap');
  if (!el || typeof L === 'undefined') return;
  var lat = Number(document.getElementById('fLat').value) || 15.6;
  var lng = Number(document.getElementById('fLng').value) || 32.53;
  if (adminMap) { adminMap.remove(); adminMap = null; }
  adminMap = L.map(el, { scrollWheelZoom: false }).setView([lat, lng], editing ? 14 : 11);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap'
  }).addTo(adminMap);
  var marker = L.marker([lat, lng], { draggable: true }).addTo(adminMap);
  function setCoords(latlng) {
    document.getElementById('fLat').value = latlng.lat.toFixed(6);
    document.getElementById('fLng').value = latlng.lng.toFixed(6);
    marker.setLatLng(latlng);
  }
  adminMap.on('click', function (ev) { setCoords(ev.latlng); });
  marker.on('dragend', function () { setCoords(marker.getLatLng()); });
  setTimeout(function () { if (adminMap) adminMap.invalidateSize(); }, 60);
}



// ---------- تسجيل الدخول المخفي (#/login بس) ----------
function renderLogin() {
  document.getElementById('page').innerHTML = '<main class="content">' +
    pageHeadHtml('دخول صاحب الطرمبة') +
    '<section class="panel"><h2>دخول أصحاب الطرمبات</h2>' +
    '<form class="form" id="loginForm">' +
    '<label>البريد الإلكتروني<input id="lEmail" type="email" required autocomplete="email" /></label>' +
    '<label>كلمة المرور<input id="lPassword" type="password" required autocomplete="current-password" /></label>' +
    '<p class="form-error" id="loginError" hidden></p>' +
    '<div class="action-row">' +
    '<button type="submit" class="search-btn action-main">تسجيل الدخول</button>' +
    '</div></form>' +
    '<p class="muted small">الزوار ما محتاجين حساب. صاحب الطرمبة بيدخل من هنا بالبريد وكلمة المرور العملتهم ليهو الإدارة، أو من رابط طرمبته المباشر زي <span dir="ltr">#/1</span>، وبعد الدخول بيشوف طرمبته هو بس. الحساب بيتنشئ من الإدارة بس — لو ما عندك حساب أو نسيت كلمة المرور، تواصل مع إدارة بترولي.</p></section></main>';
  bindBack();
  function fail(msg) {
    var e = document.getElementById('loginError');
    e.textContent = msg; e.hidden = false;
  }
  async function afterAuth() {
    state.profile = await BatroliData.getProfile();
    state.profilesLoaded = false;
    await reloadStations();
    var intended = null;
    try { intended = sessionStorage.getItem('batroli-intended'); } catch (e) {}
    try { sessionStorage.removeItem('batroli-intended'); } catch (e) {}
    if (intended && intended !== '#/login' && intended !== '#/admin') navigate(intended);
    else navigate(state.profile && state.profile.role === 'admin' ? '#/admin' : '#/owner');
  }
  document.getElementById('loginForm').addEventListener('submit', async function (ev) {
    ev.preventDefault();
    try {
      await BatroliData.signIn(
        document.getElementById('lEmail').value.trim(),
        document.getElementById('lPassword').value);
      showToast('أهلاً بيك');
      await afterAuth();
    } catch (e) { fail(e.message); }
  });
}

// ---------- دخول الإدارة (#/admin بس، بريد رئيسي واحد) ----------
function renderAdminLogin() {
  document.getElementById('page').innerHTML = '<main class="content">' +
    pageHeadHtml('دخول الإدارة') +
    '<section class="panel"><h2>مرحباً إدارة بترولي</h2>' +
    '<p class="muted">دي صفحة دخول الإدارة بس. سجّل دخولك بالبريد الرئيسي عشان تدير الطرمبات.</p>' +
    '<form class="form" id="adminLoginForm">' +
    '<label>البريد الإلكتروني<input id="aEmail" type="email" value="' + ADMIN_EMAIL +
    '" readonly autocomplete="email" dir="ltr" /></label>' +
    '<label>كلمة المرور<input id="aPassword" type="password" required autocomplete="current-password" /></label>' +
    '<p class="form-error" id="adminLoginError" hidden></p>' +
    '<div class="action-row">' +
    '<button type="submit" class="search-btn action-main">تسجيل الدخول</button>' +
    '</div></form>' +
    '<p class="muted small">الدخول ده للإدارة بس وبالبريد الرئيسي. صاحب الطرمبة بيدخل من رابط طرمبته زي <span dir="ltr">#/1</span> أو من <span dir="ltr">#/login</span>.</p></section></main>';
  bindBack();
  function fail(msg) {
    var e = document.getElementById('adminLoginError');
    e.textContent = msg; e.hidden = false;
  }
  document.getElementById('adminLoginForm').addEventListener('submit', async function (ev) {
    ev.preventDefault();
    try {
      await BatroliData.signIn(ADMIN_EMAIL, document.getElementById('aPassword').value);
      state.profile = await BatroliData.getProfile();
      if (!state.profile || state.profile.role !== 'admin') {
        await BatroliData.signOut();
        state.profile = null;
        return fail('الحساب ده ما عندو صلاحية إدارة. الدخول هنا للإدارة بس.');
      }
      state.profilesLoaded = false;
      await reloadStations();
      showToast('أهلاً بيك');
      navigate('#/admin');
      render();
    } catch (e) { fail(e.message); }
  });
}
function renderForbidden(message) {
  document.getElementById('page').innerHTML = '<main class="content">' +
    pageHeadHtml('ما عندك صلاحية') +
    '<div class="empty-state"><p>' + esc(message) + '</p></div>' +
    logoutButtonHtml() + '</main>';
  bindBack(); bindLogout();
}

// ---------- التوجيه (الراوتر) ----------
function routeFromHash() {
  var hash = window.location.hash;
  var station = hash.match(/^#\/station\/(.+)$/);
  if (station) return { page: 'station', stationId: decodeURIComponent(station[1]) };
  // كلمات محجوزة ليها صفحاتها، وما بتتاخد كرابط طرمبة
  if (hash === '#/stations' || hash === '#/search') return { page: 'stations' };
  if (hash === '#/map') return { page: 'map' };
  if (hash === '#/about') return { page: 'about' };
  // الإدارة وصاحب الطرمبة: رابط مباشر بس، ما ظاهرين في الواجهة
  if (hash === '#/login') return { page: 'login' };
  var owner = hash.match(/^#\/owner(?:\/(.+))?$/);
  if (owner) return { page: 'owner', ownerSlug: owner[1] ? decodeURIComponent(owner[1]) : null };
  if (hash === '#/admin') return { page: 'admin' };
  if (hash === '' || hash === '#' || hash === '#/') return { page: 'home' };
  // رابط قصير لصاحب الطرمبة من غير كلمة owner: #/sopa أو #/1
  var short = hash.match(/^#\/([^/]+)$/);
  if (short) return { page: 'owner', ownerSlug: decodeURIComponent(short[1]) };
  return { page: 'home' };
}
function render() {
  stopBanner();
  var route = routeFromHash();
  if (adminMap && route.page !== 'admin') { adminMap.remove(); adminMap = null; }
  if (leafletMap && route.page !== 'stations' && route.page !== 'map' && route.page !== 'station') {
    leafletMap.remove(); leafletMap = null;
  }
  renderDrawer(route.page);
  if (route.page === 'admin' && !BatroliData.getSession()) {
    renderAdminLogin(); return;
  }
  if (route.page !== 'login' && state.loading) {
    document.getElementById('page').innerHTML = loadingHtml();
    return;
  }
  if (route.page !== 'login' && state.loadError) {
    document.getElementById('page').innerHTML = loadErrorHtml();
    bindRetry();
    return;
  }
  if (route.page === 'owner' && !BatroliData.getSession()) {
    try { sessionStorage.setItem('batroli-intended', window.location.hash); } catch (e) {}
    navigate('#/login'); return;
  }
  if (route.page === 'admin' || route.page === 'owner') {
    if (!state.profile) {
      document.getElementById('page').innerHTML = loadingHtml();
      BatroliData.getProfile().then(function (profile) {
        state.profile = profile; render();
      }).catch(function () { BatroliData.clearSession(); state.profile = null; if (route.page === 'admin') renderAdminLogin(); else navigate('#/login'); });
      return;
    }
    if (route.page === 'admin' && state.profile.role !== 'admin') {
      renderForbidden('لوحة الإدارة للإدارة بس. حسابك صاحب طرمبة، لوحتك في #/owner.');
      return;
    }
  }
  if (route.page === 'login') {
    renderLogin();
  } else if (route.page === 'stations') {
    state.search.view = 'list';
    renderSearchPage('الطرمبات');
  } else if (route.page === 'map') {
    state.search.view = 'map';
    renderSearchPage('خريطة الطرمبات');
  } else if (route.page === 'station') {
    renderStationDetails(route.stationId);
  } else if (route.page === 'about') {
    renderAbout();
  } else if (route.page === 'owner') {
    renderOwner(route.ownerSlug);
  } else if (route.page === 'admin') {
    renderAdmin();
  } else {
    renderHome();
  }
}

// ---------- بداية التشغيل ----------
document.getElementById('menuBtn').addEventListener('click', openDrawer);
document.getElementById('drawerClose').addEventListener('click', closeDrawer);
document.getElementById('drawerOverlay').addEventListener('click', closeDrawer);
document.getElementById('logoBtn').addEventListener('click', function () { navigate('#/'); });
document.addEventListener('keydown', function (e) {
  if (e.key !== 'Escape') return;
  if (document.getElementById('locationModalOverlay')) dismissLocationPrompt();
  else closeDrawer();
});
window.addEventListener('hashchange', function () {
  closeLocationPrompt();
  closeDrawer();
  window.scrollTo(0, 0);
  render();
});
initLoad();
