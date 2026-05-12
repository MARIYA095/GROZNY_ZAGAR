document.addEventListener('DOMContentLoaded', () => {
  // Preloader
  const pre = document.getElementById('preloader');
  const bar = document.getElementById('preBar');
  const start = performance.now();
  function animateBar() {
    const p = Math.min((performance.now() - start) / 1000 * 100, 100);
    if (bar) bar.style.width = p + '%';
    if (p < 100) requestAnimationFrame(animateBar);
  }
  animateBar();
  window.addEventListener('load', () => {
    setTimeout(() => { if (pre) pre.classList.add('done'); }, Math.max(0, 1000 - (performance.now() - start)));
  });

  // Reveal animations
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.1 });
  document.querySelectorAll('.reveal-up, .reveal-fade').forEach(el => observer.observe(el));
  document.querySelectorAll('.hero .reveal-up, .hero .reveal-fade').forEach((el, i) => setTimeout(() => el.classList.add('visible'), i * 80));

  // Burger menu
  const burger = document.getElementById('burger');
  const mobMenu = document.getElementById('mobMenu');
  if (burger && mobMenu) {
    burger.addEventListener('click', () => {
      mobMenu.classList.toggle('open');
      const spans = burger.querySelectorAll('span');
      if (mobMenu.classList.contains('open')) {
        spans[0].style.transform = 'translateY(6px) rotate(45deg)';
        spans[1].style.opacity = '0';
        spans[2].style.transform = 'translateY(-6px) rotate(-45deg)';
      } else {
        spans.forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
      }
    });
    mobMenu.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        mobMenu.classList.remove('open');
        const spans = burger.querySelectorAll('span');
        spans.forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
      });
    });
  }

  // Reviews carousel
  const revItems = document.querySelectorAll('.rv-item');
  const dotsWrap = document.getElementById('rvDots');
  if (revItems.length && dotsWrap) {
    revItems.forEach((_, i) => {
      const dot = document.createElement('div');
      dot.className = 'rv-dot' + (i === 0 ? ' active' : '');
      dot.addEventListener('click', () => goTo(i));
      dotsWrap.appendChild(dot);
    });
    let cur = 0;
    function goTo(n) {
      revItems[cur].classList.remove('active');
      dotsWrap.children[cur]?.classList.remove('active');
      cur = (n + revItems.length) % revItems.length;
      revItems[cur].classList.add('active');
      dotsWrap.children[cur]?.classList.add('active');
    }
    document.getElementById('rvPrev')?.addEventListener('click', () => goTo(cur - 1));
    document.getElementById('rvNext')?.addEventListener('click', () => goTo(cur + 1));
    setInterval(() => goTo(cur + 1), 5000);
  }

  // FAQ accordion
  document.querySelectorAll('.faq-question').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq-item');
      if (item) item.classList.toggle('open');
    });
  });

  // Booking WhatsApp form
  const nameInp = document.getElementById('bfName');
  const phoneInp = document.getElementById('bfPhone');
  const serviceSel = document.getElementById('bfService');
  const dateInp = document.getElementById('bfDate');
  const noteInp = document.getElementById('bfNote');
  const timeSlots = document.querySelectorAll('.time-slot');
  const btnWA = document.getElementById('btnBookWa');
  const previewDiv = document.getElementById('waPreview');
  const waText = document.getElementById('waText');
  let selectedTime = localStorage.getItem('selectedTime') || '';

  if (dateInp) {
    const today = new Date().toISOString().split('T')[0];
    dateInp.min = today;
    if (!dateInp.value) dateInp.value = today;
  }

  if (phoneInp) {
    phoneInp.addEventListener('input', function (e) {
      let val = e.target.value.replace(/\D/g, '');
      if (val.length > 11) val = val.slice(0, 11);
      let formatted = '+7';
      if (val.length > 1) formatted += ' (' + val.slice(1, 4);
      if (val.length > 4) formatted += ') ' + val.slice(4, 7);
      if (val.length > 7) formatted += '-' + val.slice(7, 9);
      if (val.length > 9) formatted += '-' + val.slice(9, 11);
      e.target.value = formatted;
    });
  }

  timeSlots.forEach(slot => {
    slot.addEventListener('click', () => {
      timeSlots.forEach(s => s.classList.remove('selected'));
      slot.classList.add('selected');
      selectedTime = slot.dataset.time;
      localStorage.setItem('selectedTime', selectedTime);
      updatePreview();
    });
  });

  function formatDate(dateVal) {
    if (!dateVal) return '';
    const [y, m, d] = dateVal.split('-');
    const months = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
    return `${parseInt(d)} ${months[parseInt(m) - 1]} ${y}`;
  }

  function updatePreview() {
    const name = nameInp?.value.trim() || '';
    const phone = phoneInp?.value.trim() || '';
    const service = serviceSel?.value || '';
    const date = dateInp?.value || '';
    const note = noteInp?.value.trim() || '';
    const phoneDigits = phone.replace(/\D/g, '');
    const ready = name && phoneDigits.length >= 10 && service && date && selectedTime;
    if (btnWA) btnWA.disabled = !ready;
    if (ready && previewDiv && waText) {
      let msg = `Здравствуйте! 🌸\n\nЯ хочу записаться на процедуру:\n👤 Имя: ${name}\n📞 Телефон: ${phone}\n✨ Процедура: ${service}\n📅 Дата: ${formatDate(date)}\n🕐 Время: ${selectedTime}`;
      if (note) msg += `\n💬 Комментарий: ${note}`;
      msg += `\n\nПожалуйста, подтвердите запись. Спасибо! 💛`;
      waText.innerText = msg;
      previewDiv.classList.add('show');
      btnWA.onclick = () => {
        if (btnWA.disabled) return;
        window.open(`https://wa.me/79656410707?text=${encodeURIComponent(msg)}`, '_blank');
      };
    } else if (previewDiv) {
      previewDiv.classList.remove('show');
    }
  }

  [nameInp, phoneInp, serviceSel, dateInp, noteInp].forEach(f => f?.addEventListener('input', updatePreview));
  if (selectedTime) {
    timeSlots.forEach(s => { if (s.dataset.time === selectedTime) s.classList.add('selected'); });
  }
  updatePreview();

  // Smooth scroll for anchor links
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#') return;
      const target = document.querySelector(targetId);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });
});