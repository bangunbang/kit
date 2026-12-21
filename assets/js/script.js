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
      const action = featured.registrationUrl
        ? '<a class="rb-link-btn" href="'+esc(featured.registrationUrl)+'" target="_blank" rel="noopener">'+esc(featured.registrationLabel||'Info & Pendaftaran')+' ↗</a>'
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
        const link = e.registrationUrl
          ? '<a class="rb-link-btn" href="'+esc(e.registrationUrl)+'" target="_blank" rel="noopener">'+esc(e.registrationLabel||'Info & Pendaftaran')+' ↗</a>'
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
