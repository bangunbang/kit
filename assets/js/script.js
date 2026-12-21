const menu=document.getElementById('menu'),links=document.getElementById('navlinks');menu.addEventListener('click',()=>{links.classList.toggle('open');menu.textContent=links.classList.contains('open')?'×':'☰'});links.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{links.classList.remove('open');menu.textContent='☰'}));document.getElementById('year').textContent=new Date().getFullYear();


/* RUANG BANGKIT EVENT FEED — isolated from existing navigation behavior */
(function(){
  const API_URL = 'https://script.google.com/macros/s/AKfycbwWSbaAsdYLSt2Vi5fHpadXKos6oeSDa3JJaJjwPY0ghMSfOJ11Zizh3IkBUlcU-B6hVA/exec';
  const root = document.getElementById('rb-event-root');
  const history = document.getElementById('rb-event-history');
  if (!root || !history) return;
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const dateText = (value) => { if(!value) return 'Akan diumumkan'; const d=new Date(value+'T00:00:00'); return isNaN(d)?esc(value):new Intl.DateTimeFormat('id-ID',{day:'numeric',month:'long',year:'numeric'}).format(d); };
  const statusText = (s) => ({coming:'Segera hadir',open:'Pendaftaran dibuka',full:'Kuota penuh',completed:'Selesai',draft:'Segera diumumkan'})[s] || 'Segera diumumkan';
  function render(data){
    const events=Array.isArray(data.events)?data.events:[];
    const upcoming=events.filter(e=>e.status!=='completed' && e.status!=='draft').sort((a,b)=>(a.date||'9999').localeCompare(b.date||'9999'));
    const active=upcoming[0] || events.find(e=>e.status==='draft') || null;
    if(!active){root.innerHTML='<div class="rb-empty"><strong>Event berikutnya sedang disiapkan.</strong>Informasi seminar dan kegiatan terbaru akan segera diumumkan.</div>';}
    else {
      const poster=active.posterUrl?'<img src="'+esc(active.posterUrl)+'" alt="Poster '+esc(active.title)+'" loading="lazy">':'<div class="rb-feature-placeholder">RUANG<br>BANGKIT<br><span style="font-size:13px;letter-spacing:.18em">BATCH '+esc(active.batch||'')+'</span></div>';
      const action=active.registrationUrl?'<a class="rb-link-btn" href="'+esc(active.registrationUrl)+'" target="_blank" rel="noopener">'+esc(active.registrationLabel||'Info & Pendaftaran')+' ↗</a>':'<span class="rb-status">'+statusText(active.status)+'</span>';
      root.innerHTML='<article class="rb-feature"><div class="rb-feature-poster">'+poster+'</div><div class="rb-feature-copy"><span class="rb-event-kicker">Event selanjutnya · Batch '+esc(active.batch||'-')+'</span><span class="rb-status '+(active.status==='open'?'open':active.status==='full'?'full':'')+'">'+statusText(active.status)+'</span><h3 class="rb-event-title">'+esc(active.title)+'</h3><p class="rb-event-desc">'+esc(active.description||'Informasi lengkap mengenai kegiatan Ruang Bangkit akan diperbarui di sini.')+'</p><div class="rb-event-meta"><div class="rb-meta-item"><span class="rb-meta-label">Tanggal</span><span class="rb-meta-value">'+dateText(active.date)+'</span></div><div class="rb-meta-item"><span class="rb-meta-label">Waktu</span><span class="rb-meta-value">'+esc(active.time||'Akan diumumkan')+'</span></div><div class="rb-meta-item"><span class="rb-meta-label">Lokasi</span><span class="rb-meta-value">'+esc(active.location||'Akan diumumkan')+'</span></div><div class="rb-meta-item"><span class="rb-meta-label">Kategori</span><span class="rb-meta-value">'+esc(active.category||'Seminar')+'</span></div></div><div class="rb-event-actions">'+action+(active.detailUrl?'<a class="rb-link-btn secondary" href="'+esc(active.detailUrl)+'" target="_blank" rel="noopener">Detail acara ↗</a>':'')+'</div></div></article>';
    }
    const past=events.filter(e=>e.status==='completed').sort((a,b)=>(b.batch||0)-(a.batch||0));
    history.innerHTML=past.length?past.map(e=>'<article class="rb-history-card"><span class="rb-status">Batch '+esc(e.batch)+' · Selesai</span><h4>'+esc(e.title)+'</h4><p>'+esc(e.description||'Dokumentasi kegiatan Ruang Bangkit.')+'</p><span class="rb-meta-label">'+dateText(e.date)+'</span>'+(e.posterUrl?'<a class="rb-link-btn secondary" style="margin-top:12px" href="'+esc(e.posterUrl)+'" target="_blank" rel="noopener">Lihat poster ↗</a>':'')+'</article>').join(''):'<p class="rb-muted">Riwayat batch yang telah selesai akan tersimpan dan tampil di sini.</p>';
  }
  function load(){
    if(!API_URL || API_URL.includes('PASTE_GOOGLE')){root.innerHTML='<div class="rb-empty"><strong>Agenda Ruang Bangkit</strong>Dashboard event sudah disiapkan. Hubungkan URL Google Apps Script agar event yang dikelola admin tampil otomatis di sini.</div>';return;}
    const cb='rbEventCallback_'+Date.now();const s=document.createElement('script');const timer=setTimeout(()=>{cleanup();root.innerHTML='<div class="rb-empty"><strong>Agenda belum dapat dimuat.</strong>Silakan coba beberapa saat lagi.</div>';},12000);
    function cleanup(){clearTimeout(timer);delete window[cb];s.remove();}
    window[cb]=(data)=>{cleanup();if(data&&data.ok)render(data);else root.innerHTML='<div class="rb-empty">Informasi event belum tersedia.</div>';};
    s.src=API_URL+'?action=publicEvents&callback='+cb+'&_='+Date.now();s.onerror=()=>{cleanup();root.innerHTML='<div class="rb-empty">Koneksi agenda sedang bermasalah.</div>';};document.head.appendChild(s);
  }
  load();
})();
