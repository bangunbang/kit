const menu=document.getElementById('menu'),links=document.getElementById('navlinks');menu.addEventListener('click',()=>{links.classList.toggle('open');menu.textContent=links.classList.contains('open')?'×':'☰'});links.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{links.classList.remove('open');menu.textContent='☰'}));document.getElementById('year').textContent=new Date().getFullYear();


/* RUANG BANGKIT EVENT FEED — featured nearest event + horizontal event slider */
(function(){
  const API_URL = 'https://script.google.com/macros/s/AKfycbwWSbaAsdYLSt2Vi5fHpadXKos6oeSDa3JJaJjwPY0ghMSfOJ11Zizh3IkBUlcU-B6hVA/exec';
  const root = document.getElementById('rb-event-root');
  const history = document.getElementById('rb-event-history');
  if (!root || !history) return;

  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const dateText = (value) => {
    if(!value) return 'Tanggal belum ditentukan';
    const d = new Date(value + 'T00:00:00');
    return isNaN(d) ? esc(value) : new Intl.DateTimeFormat('id-ID',{day:'numeric',month:'long',year:'numeric'}).format(d);
  };
  const statusText = (s) => ({
    coming:'Segera hadir', open:'Pendaftaran dibuka', full:'Kuota penuh',
    completed:'Selesai', draft:'Segera diumumkan'
  })[s] || 'Segera diumumkan';

  const DEFAULT_EVENT_WA = '6281297666500';
  function buildEventWaUrl(e, phone){
    const digits = String(phone || DEFAULT_EVENT_WA).replace(/\D/g, '') || DEFAULT_EVENT_WA;
    const msg = [
      'Halo Ruang Bangkit, saya mau ikut daftar Sharing Bisnis Kontraktor:',
      '',
      '• Event: ' + (e.title || '-') + (e.batch ? ' (Batch ' + e.batch + ')' : ''),
      '• Tanggal: ' + dateText(e.date),
      '• Jam: ' + (e.time || 'Akan diumumkan'),
      '• Lokasi: ' + (e.location || 'Akan diumumkan'),
      '',
      'Mohon info pendaftaran selanjutnya. Terima kasih!'
    ].join('\n');
    return 'https://wa.me/' + digits + '?text=' + encodeURIComponent(msg);
  }
  function resolveRegistrationUrl(e){
    const raw = String(e.registrationUrl || '').trim();
    if (!raw) return e.status === 'open' ? buildEventWaUrl(e, DEFAULT_EVENT_WA) : '';
    // Jika link WA / wame.id belum punya ?text=, otomatis isi pesan lengkap dari inputan event
    const waMatch = raw.match(/(?:wa\.me|api\.whatsapp\.com\/send\?phone=)\/?(\d{8,15})/i);
    if (waMatch && !/[?&]text=/i.test(raw)) return buildEventWaUrl(e, waMatch[1]);
    if (/wame\.id\/ruangbangkit/i.test(raw) && !/[?&]text=/i.test(raw)) return buildEventWaUrl(e, DEFAULT_EVENT_WA);
    // Jika admin cuma mengisi nomor HP langsung (mis. 081297666500 atau 62812...)
    if (/^[+0-9\s-]{9,18}$/.test(raw)) {
      let digits = raw.replace(/\D/g, '');
      if (digits.startsWith('0')) digits = '62' + digits.slice(1);
      return buildEventWaUrl(e, digits);
    }
    return raw;
  }

  function eventDateKey(e){
    return e.date && /^\d{4}-\d{2}-\d{2}$/.test(e.date) ? e.date : '9999-12-31';
  }
  function render(data){
    const events = Array.isArray(data.events) ? data.events : [];
    const upcoming = events.filter(e => e.status !== 'completed')
      .sort((a,b) => eventDateKey(a).localeCompare(eventDateKey(b)) || (Number(a.batch)||0)-(Number(b.batch)||0));
    const completed = events.filter(e => e.status === 'completed')
      .sort((a,b) => (Number(b.batch)||0)-(Number(a.batch)||0));
    const featured = upcoming[0] || completed[0] || null;

    if(!featured){
      root.innerHTML = '<div class="rb-empty"><strong>Event Ruang Bangkit sedang disiapkan.</strong>Agenda terbaru akan segera diumumkan.</div>';
    } else {
      const poster = featured.posterUrl
        ? '<img src="'+esc(featured.posterUrl)+'" alt="Poster '+esc(featured.title)+'" loading="lazy">'
        : '<div class="rb-feature-placeholder">RUANG<br>BANGKIT<br><span>BATCH '+esc(featured.batch||'-')+'</span></div>';
      const regUrl = resolveRegistrationUrl(featured);
      const action = regUrl
        ? '<a class="rb-link-btn" href="'+esc(regUrl)+'" target="_blank" rel="noopener">'+esc(featured.registrationLabel||'Info & Pendaftaran')+' ↗</a>'
        : '<span class="rb-status '+(featured.status==='open'?'open':featured.status==='full'?'full':'')+'">'+statusText(featured.status)+'</span>';
      root.innerHTML =
        '<article class="rb-feature"><div class="rb-feature-poster">'+poster+'</div>'+
        '<div class="rb-feature-copy"><span class="rb-event-kicker">Event terdekat · Batch '+esc(featured.batch||'-')+'</span>'+
        '<span class="rb-status '+(featured.status==='open'?'open':featured.status==='full'?'full':'')+'">'+statusText(featured.status)+'</span>'+
        '<h3 class="rb-event-title">'+esc(featured.title)+'</h3>'+
        '<p class="rb-event-desc">'+esc(featured.description||'Informasi lengkap kegiatan Ruang Bangkit akan diperbarui di sini.')+'</p>'+
        '<div class="rb-event-meta"><div class="rb-meta-item"><span class="rb-meta-label">Tanggal</span><span class="rb-meta-value">'+dateText(featured.date)+'</span></div>'+
        '<div class="rb-meta-item"><span class="rb-meta-label">Waktu</span><span class="rb-meta-value">'+esc(featured.time||'Akan diumumkan')+'</span></div>'+
        '<div class="rb-meta-item"><span class="rb-meta-label">Lokasi</span><span class="rb-meta-value">'+esc(featured.location||'Akan diumumkan')+'</span></div>'+
        '<div class="rb-meta-item"><span class="rb-meta-label">Kategori</span><span class="rb-meta-value">'+esc(featured.category||'Seminar')+'</span></div></div>'+
        '<div class="rb-event-actions">'+action+(featured.detailUrl?'<a class="rb-link-btn secondary" href="'+esc(featured.detailUrl)+'" target="_blank" rel="noopener">Detail acara ↗</a>':'')+'</div></div></article>';
    }

    const others = events.filter(e => !featured || e.id !== featured.id)
      .sort((a,b) => {
        const ac = a.status === 'completed' ? 1 : 0, bc = b.status === 'completed' ? 1 : 0;
        return ac-bc || eventDateKey(a).localeCompare(eventDateKey(b)) || (Number(a.batch)||0)-(Number(b.batch)||0);
      });

    if(!others.length){
      history.innerHTML = '<div class="rb-empty"><strong>Belum ada event lainnya.</strong>Event berikutnya yang dibuat melalui dashboard akan otomatis tampil di sini.</div>';
      return;
    }

    history.innerHTML =
      '<div class="rb-slider-head"><div><span class="eyebrow">Jelajahi agenda</span><h3>Event Lainnya <span class="gold">Ruang Bangkit</span></h3><p class="rb-muted">Agenda mendatang dan perjalanan batch sebelumnya.</p></div>'+
      '<div class="rb-slider-controls"><button type="button" class="rb-slide-btn" data-dir="-1" aria-label="Geser ke kiri">←</button><button type="button" class="rb-slide-btn" data-dir="1" aria-label="Geser ke kanan">→</button></div></div>'+
      '<div class="rb-event-slider" id="rb-event-slider">'+others.map(e=>{
        const statusClass = e.status==='open'?'open':e.status==='full'?'full':'';
        const poster = e.posterUrl
          ? '<img class="rb-slide-poster" src="'+esc(e.posterUrl)+'" alt="Poster '+esc(e.title)+'" loading="lazy">'
          : '<div class="rb-slide-poster rb-slide-placeholder"><span>RUANG<br>BANGKIT</span><small>BATCH '+esc(e.batch||'-')+'</small></div>';
        const regUrl = resolveRegistrationUrl(e);
        const link = regUrl
          ? '<a class="rb-link-btn" href="'+esc(regUrl)+'" target="_blank" rel="noopener">'+esc(e.registrationLabel||'Info & Pendaftaran')+' ↗</a>'
          : (e.detailUrl ? '<a class="rb-link-btn secondary" href="'+esc(e.detailUrl)+'" target="_blank" rel="noopener">Detail acara ↗</a>' : '');
        return '<article class="rb-slide-card"><div class="rb-slide-image">'+poster+'<span class="rb-status '+statusClass+'">'+statusText(e.status)+'</span></div>'+
          '<div class="rb-slide-body"><span class="rb-slide-batch">BATCH '+esc(e.batch||'-')+' · '+esc(e.category||'Seminar')+'</span>'+
          '<h4>'+esc(e.title)+'</h4><p>'+dateText(e.date)+'<br>'+esc(e.location||'Lokasi akan diumumkan')+'</p>'+
          (e.description?'<p class="rb-slide-description">'+esc(e.description)+'</p>':'')+link+'</div></article>';
      }).join('')+'</div>';

    const slider = document.getElementById('rb-event-slider');
    history.querySelectorAll('.rb-slide-btn').forEach(btn => btn.addEventListener('click', () => {
      const card = slider.querySelector('.rb-slide-card');
      const distance = card ? card.getBoundingClientRect().width + 16 : 300;
      slider.scrollBy({left:Number(btn.dataset.dir)*distance, behavior:'smooth'});
    }));
  }

  function load(){
    const callback = 'rbEventCallback_' + Date.now();
    const script = document.createElement('script');
    let finished = false;
    const timer = setTimeout(() => {
      if(finished) return; finished=true; cleanup();
      root.innerHTML='<div class="rb-empty"><strong>Agenda belum dapat dimuat.</strong>Silakan refresh beberapa saat lagi.</div>';
    }, 15000);
    function cleanup(){ clearTimeout(timer); delete window[callback]; script.remove(); }
    window[callback] = (data) => {
      if(finished) return; finished=true; cleanup();
      if(data && data.ok) render(data);
      else root.innerHTML='<div class="rb-empty"><strong>Data agenda belum tersedia.</strong>Periksa koneksi API Event Manager.</div>';
    };
    script.src = API_URL + '?action=publicEvents&callback=' + callback + '&_=' + Date.now();
    script.onerror = () => {
      if(finished) return; finished=true; cleanup();
      root.innerHTML='<div class="rb-empty"><strong>Koneksi agenda bermasalah.</strong>Silakan coba lagi nanti.</div>';
    };
    document.head.appendChild(script);
  }
  load();
})();


/* RUANG BANGKIT PUBLIC CMS FEEDS — gallery + articles */
(function () {
  const API_URL = 'https://script.google.com/macros/s/AKfycbwWSbaAsdYLSt2Vi5fHpadXKos6oeSDa3JJaJjwPY0ghMSfOJ11Zizh3IkBUlcU-B6hVA/exec';

  const style = document.createElement('style');
  style.id = 'rb-cms-feed-styles';
  style.textContent = `
    .rb-gallery-state,.rb-article-loading,.rb-cms-empty{grid-column:1/-1;padding:22px;text-align:center;color:#b9b2ca;border:1px dashed rgba(196,181,253,.22);border-radius:14px}
    #rb-gallery-root{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,230px),1fr));gap:18px}
    .rb-cms-gallery-card{display:block;overflow:hidden;border:1px solid rgba(196,181,253,.16);border-radius:16px;background:#171020;color:inherit;text-decoration:none;transition:transform .2s,border-color .2s}
    .rb-cms-gallery-card:hover{transform:translateY(-3px);border-color:rgba(192,132,252,.55)}
    .rb-cms-gallery-image{display:block;width:100%;aspect-ratio:4/3;object-fit:cover;background:linear-gradient(135deg,#241538,#5b21b6)}
    .rb-cms-gallery-fallback{aspect-ratio:4/3;display:flex;align-items:center;justify-content:center;text-align:center;padding:20px;color:#fff;font-weight:800;background:linear-gradient(135deg,#160e24,#573078)}
    .rb-cms-gallery-copy{padding:14px 16px}.rb-cms-gallery-copy strong{display:block;color:#fff;margin-bottom:6px}.rb-cms-gallery-copy span{font-size:12px;color:#b9b2ca;line-height:1.6}
    #rb-articles-root{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,270px),1fr));gap:20px}
    .rb-cms-article-card{display:flex;flex-direction:column;overflow:hidden;border:1px solid rgba(196,181,253,.16);border-radius:17px;background:linear-gradient(145deg,#181027,#0d0916)}
    .rb-cms-article-cover{width:100%;aspect-ratio:16/9;object-fit:cover;background:linear-gradient(135deg,#241538,#6b287c)}
    .rb-cms-article-content{display:flex;flex:1;flex-direction:column;padding:18px}
    .rb-cms-article-meta{font-size:11px;color:#c4b5fd;text-transform:uppercase;letter-spacing:.07em;margin-bottom:8px}
    .rb-cms-article-content h3{font-size:19px;line-height:1.35;color:#fff;margin:0 0 9px}
    .rb-cms-article-content p{font-size:14px;line-height:1.7;color:#b9b2ca;margin:0 0 17px}
    .rb-cms-article-button{margin-top:auto;align-self:flex-start;padding:10px 14px;border:1px solid rgba(196,181,253,.25);border-radius:9px;background:rgba(147,51,234,.16);color:#e9d5ff;font-weight:700;cursor:pointer}
    @media(max-width:600px){#rb-gallery-root,#rb-articles-root{grid-template-columns:1fr;gap:14px}}
  `;
  style.textContent += `
    #rb-gallery-root button.rb-cms-gallery-card{display:block;width:100%;text-align:left;padding:0;border:0;cursor:zoom-in;font:inherit}
    #rb-gallery-root .rb-cms-gallery-card{color:inherit;text-decoration:none}
  `;
  document.head.appendChild(style);

  const esc = value => String(value == null ? '' : value).replace(/[&<>"']/g, c => ({
    '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
  })[c]);

  function fetchPublic(type, onSuccess, onError) {
    const callback = 'rbCms_' + type + '_' + Date.now() + '_' + Math.floor(Math.random() * 10000);
    const script = document.createElement('script');
    let finished = false;
    const timer = setTimeout(() => finish(onError, 'Waktu tunggu pengambilan data habis.'), 15000);

    function cleanup() {
      clearTimeout(timer);
      try { delete window[callback]; } catch (_) { window[callback] = undefined; }
      script.remove();
    }
    function finish(handler, value) {
      if (finished) return;
      finished = true;
      cleanup();
      if (handler) handler(value);
    }
    window[callback] = data => {
      if (!data || data.ok !== true || !Array.isArray(data.data)) {
        finish(onError, data && data.error ? data.error : 'Format data dari CMS tidak sesuai.');
        return;
      }
      finish(onSuccess, data.data);
    };
    script.onerror = () => finish(onError, 'Koneksi ke Apps Script gagal.');
    script.src = API_URL + '?action=publicContent&type=' + encodeURIComponent(type) +
      '&callback=' + encodeURIComponent(callback) + '&_=' + Date.now();
    document.head.appendChild(script);
  }

  function dateLabel(value) {
    if (!value) return '';
    const date = new Date(String(value).replace(' ', 'T'));
    return Number.isNaN(date.getTime()) ? String(value) :
      date.toLocaleDateString('id-ID', {day:'numeric', month:'long', year:'numeric'});
  }

  // Gallery + dashboard settings. Image clicks open a lightbox by default.
  const galleryRoot = document.getElementById('rb-gallery-root');
  const gallerySection = document.getElementById('galeri');
  function applyGallerySettings(settings) {
    const m = {};
    (settings || []).forEach(x => { m[x.key] = x.value; });
    if (gallerySection) {
      const eyebrow = gallerySection.querySelector('.section-head .eyebrow');
      const heading = gallerySection.querySelector('.section-head h2');
      const description = gallerySection.querySelector('.section-head .section-intro');
      if (eyebrow && m.gallery_label) eyebrow.textContent = m.gallery_label;
      if (heading && m.gallery_title) { const words=String(m.gallery_title).trim().split(/\\s+/); const last=words.pop()||''; heading.innerHTML=esc(words.join(' '))+(words.length?' ':'')+'<span class="gold">'+esc(last)+'</span>'; }
      if (description && m.gallery_description) description.textContent = m.gallery_description;
    }
    return {limit: Math.max(1, Math.min(30, Number(m.gallery_limit) || 9)), click: m.gallery_click || 'lightbox'};
  }
  function ensureGalleryLightbox() {
    let box = document.getElementById('rb-gallery-lightbox');
    if (box) return box;
    box = document.createElement('div');
    box.id = 'rb-gallery-lightbox';
    box.innerHTML =
      '<button type="button" aria-label="Tutup" class="rb-gallery-close">×</button>' +
      '<div class="rb-lb-inner">' +
        '<div class="rb-lb-media">' +
          '<button type="button" class="rb-lb-nav rb-lb-prev" aria-label="Foto sebelumnya">←</button>' +
          '<img alt="Dokumentasi Ruang Bangkit">' +
          '<button type="button" class="rb-lb-nav rb-lb-next" aria-label="Foto berikutnya">→</button>' +
        '</div>' +
        '<div class="rb-lb-caption"><strong></strong><span></span><p></p></div>' +
      '</div>';
    Object.assign(box.style,{position:'fixed',inset:'0',zIndex:'99999',background:'rgba(5,3,12,.94)',display:'none',alignItems:'center',justifyContent:'center',padding:'24px'});
    box.querySelector('.rb-gallery-close').style.cssText='position:absolute;top:14px;right:20px;border:0;background:transparent;color:#fff;font-size:40px;cursor:pointer;z-index:2';
    const img = box.querySelector('img');
    const capTitle = box.querySelector('.rb-lb-caption strong');
    const capMeta = box.querySelector('.rb-lb-caption span');
    const capDesc = box.querySelector('.rb-lb-caption p');
    let list = [], cur = 0;

    function show(idx) {
      if (!list.length) return;
      cur = (idx + list.length) % list.length;
      const item = list[cur];
      img.src = item.thumbnailUrl || item.sourceUrl || '';
      img.alt = item.title || 'Dokumentasi Ruang Bangkit';
      capTitle.textContent = item.title || 'Dokumentasi Ruang Bangkit';
      capMeta.textContent = [item.album || 'Dokumentasi', dateLabel(item.eventDate), (cur + 1) + ' / ' + list.length].filter(Boolean).join(' · ');
      capDesc.textContent = item.description || '';
      box.style.display = 'flex';
      document.body.style.overflow = 'hidden';
    }
    const close = () => { box.style.display = 'none'; document.body.style.overflow = ''; };

    box.querySelector('.rb-lb-prev').addEventListener('click', (e) => { e.stopPropagation(); show(cur - 1); });
    box.querySelector('.rb-lb-next').addEventListener('click', (e) => { e.stopPropagation(); show(cur + 1); });
    box.addEventListener('click', e => { if (e.target === box || e.target.closest('.rb-gallery-close')) close(); });
    document.addEventListener('keydown', e => {
      if (box.style.display !== 'flex') return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') show(cur - 1);
      if (e.key === 'ArrowRight') show(cur + 1);
    });
    document.body.appendChild(box);
    box._open = (items, index) => { list = items || []; show(index || 0); };
    return box;
  }

  function renderGalleryCards(rows, cfg) {
    const toolbar = document.getElementById('rb-gallery-toolbar');
    const shell = galleryRoot.closest('.rb-gallery-shell');
    const isScrollable = rows.length > 8;
    galleryRoot.classList.toggle('is-scrollable', isScrollable);
    if (shell) shell.classList.toggle('has-scroll', isScrollable);

    if (toolbar) {
      toolbar.innerHTML =
        '<div class="rb-gallery-meta-bar">' +
          '<span class="rb-gallery-count-pill">' + rows.length + ' Dokumentasi</span>' +
          '<span class="rb-gallery-scroll-hint">' + (isScrollable ? 'Scroll ke bawah untuk lihat semua ↓' : 'Klik foto untuk perbesar') + '</span>' +
        '</div>' +
        '<button type="button" class="rb-gallery-mode-btn" id="rb-gallery-mode-btn">▦ Lihat Grid 2 Kolom</button>';
      const modeBtn = document.getElementById('rb-gallery-mode-btn');
      if (modeBtn) {
        modeBtn.addEventListener('click', () => {
          const gridOn = galleryRoot.classList.toggle('is-mobile-grid');
          modeBtn.textContent = gridOn ? '⇆ Mode Geser' : '▦ Lihat Grid 2 Kolom';
        });
      }
    }

    if (!rows.length) {
      galleryRoot.innerHTML = '<div class="rb-cms-empty">Belum ada dokumentasi yang dipublikasikan.</div>';
      return;
    }

    galleryRoot.innerHTML = rows.map((item, index) => {
      const imageUrl = item.thumbnailUrl || item.sourceUrl || '';
      const isExternal = item.sourceType === 'instagram' || item.sourceType === 'youtube';
      const meta = [item.album || 'Dokumentasi', dateLabel(item.eventDate)].filter(Boolean).map(esc).join(' · ');
      const image = imageUrl
        ? '<div class="rb-gallery-thumb-wrap"><img class="rb-cms-gallery-image" src="' + esc(imageUrl) + '" alt="' + esc(item.title || 'Dokumentasi Ruang Bangkit') + '" loading="lazy"><span class="rb-gallery-zoom-pill" aria-hidden="true">' + (isExternal ? '↗' : '⊕') + '</span></div>'
        : '<div class="rb-cms-gallery-fallback">RUANG BANGKIT<br>' + esc(item.title || 'Dokumentasi') + '</div>';
      const tag = isExternal || cfg.click === 'source' ? 'a' : 'button';
      const attrs = tag === 'a'
        ? ' href="' + esc(item.sourceUrl || imageUrl || '#') + '" target="_blank" rel="noopener noreferrer"'
        : ' type="button" data-rb-gallery-image="' + index + '"';
      return '<' + tag + ' class="rb-cms-gallery-card"' + attrs + '>' + image +
        '<div class="rb-cms-gallery-copy">' +
          '<span class="rb-gal-date">' + meta + '</span>' +
          '<strong>' + esc(item.title || 'Dokumentasi Ruang Bangkit') + '</strong>' +
          (item.description ? '<span class="rb-gal-desc">' + esc(item.description) + '</span>' : '') +
        '</div></' + tag + '>';
    }).join('');

    const lightbox = ensureGalleryLightbox();
    galleryRoot.querySelectorAll('[data-rb-gallery-image]').forEach((el) => {
      el.addEventListener('click', () => lightbox._open(rows, Number(el.dataset.rbGalleryImage)));
    });
  }

  if (galleryRoot) {
    fetchPublic('settings', settings => {
      const cfg = applyGallerySettings(settings);
      fetchPublic('gallery', rows => {
        renderGalleryCards(rows.slice(0, cfg.limit), cfg);
      }, error => {
        galleryRoot.innerHTML = '<div class="rb-cms-empty">Galeri belum dapat dimuat: ' + esc(error) + '</div>';
      });
    }, () => {
      fetchPublic('gallery', rows => {
        renderGalleryCards(rows, { limit: 30, click: 'lightbox' });
      }, error => { galleryRoot.innerHTML = '<div class="rb-cms-empty">Galeri belum dapat dimuat: '+esc(error)+'</div>'; });
    });
  }

  // Articles: sheet Articles fields: title, excerpt, body, coverUrl, category, status, publishedAt.
  const articleRoot = document.getElementById('rb-articles-root');
  const modal = document.getElementById('rb-article-modal');
  let articleRows = [];

  function closeArticle() {
    if (!modal) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('rb-article-open');
  }
  function openArticle(index) {
    const item = articleRows[index];
    if (!item || !modal) return;
    const title = document.getElementById('rb-article-modal-title');
    const meta = document.getElementById('rb-article-modal-meta');
    const body = document.getElementById('rb-article-modal-body');
    const cover = document.getElementById('rb-article-modal-cover');
    if (title) title.textContent = item.title || 'Artikel Ruang Bangkit';
    if (meta) meta.textContent = [item.category || 'Ruang Bangkit Journal', dateLabel(item.publishedAt)].filter(Boolean).join(' · ');
    if (body) body.textContent = item.body || item.excerpt || 'Konten artikel belum tersedia.';
    if (cover) {
      cover.style.backgroundImage = item.coverUrl ? 'url("' + String(item.coverUrl).replace(/["\\]/g, '') + '")' : '';
      cover.style.display = item.coverUrl ? '' : 'none';
    }
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('rb-article-open');
  }

  if (articleRoot) {
    articleRoot.addEventListener('click', event => {
      const button = event.target.closest('[data-rb-article-index]');
      if (button) openArticle(Number(button.dataset.rbArticleIndex));
    });
    fetchPublic('articles', rows => {
      articleRows = rows;
      if (!rows.length) {
        articleRoot.innerHTML = '<div class="rb-cms-empty">Belum ada artikel yang dipublikasikan.</div>';
        return;
      }
      articleRoot.innerHTML = rows.map((item, index) => {
        const cover = item.coverUrl
          ? '<img class="rb-cms-article-cover" src="' + esc(item.coverUrl) + '" alt="' + esc(item.title || 'Artikel') + '" loading="lazy">'
          : '<div class="rb-cms-article-cover"></div>';
        return '<article class="rb-cms-article-card">' + cover +
          '<div class="rb-cms-article-content"><div class="rb-cms-article-meta">' +
          esc(item.category || 'Artikel') + (item.publishedAt ? ' · ' + esc(dateLabel(item.publishedAt)) : '') +
          '</div><h3>' + esc(item.title || 'Artikel Ruang Bangkit') + '</h3><p>' +
          esc(item.excerpt || '') + '</p><button class="rb-cms-article-button" type="button" data-rb-article-index="' +
          index + '">Baca Selengkapnya ↗</button></div></article>';
      }).join('');
    }, error => {
      articleRoot.innerHTML = '<div class="rb-cms-empty">Artikel belum dapat dimuat: ' + esc(error) + '</div>';
    });
  }

  if (modal) {
    modal.addEventListener('click', event => {
      if (event.target.closest('[data-close-article]')) closeArticle();
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape') closeArticle();
    });
  }
})();
