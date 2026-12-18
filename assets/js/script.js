// Bangun Bangkit — JavaScript landing page

const menu=document.getElementById('menu'),links=document.getElementById('navlinks');menu.addEventListener('click',()=>{links.classList.toggle('open');menu.textContent=links.classList.contains('open')?'×':'☰'});links.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{links.classList.remove('open');menu.textContent='☰'}));document.getElementById('year').textContent=new Date().getFullYear();
