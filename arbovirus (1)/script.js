document.addEventListener('DOMContentLoaded', () => {

  /* ---------- Header scroll state ---------- */
  const header = document.getElementById('header');
  const onScroll = () => {
    header.classList.toggle('scrolled', window.scrollY > 20);
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- Mobile nav toggle ---------- */
  const menuToggle = document.querySelector('.menu-toggle');
  const mobileNav = document.getElementById('mobileNav');

  const closeMenu = () => {
    mobileNav.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
  };

  menuToggle.addEventListener('click', () => {
    const isOpen = mobileNav.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', String(isOpen));
  });

  mobileNav.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', closeMenu);
  });

  /* ---------- Scroll reveal ---------- */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });

    revealEls.forEach(el => revealObserver.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('visible'));
  }

  /* ---------- Calendar ---------- */
  const monthTitle = document.getElementById('monthTitle');
  const calendarDays = document.getElementById('calendarDays');
  const prevBtn = document.getElementById('prevMonth');
  const nextBtn = document.getElementById('nextMonth');

  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'];

  // Show dates: year, month (0-indexed), day
  const showDates = [
    { year: 2026, month: 8, day: 26 } // Sep 26 2026 — matches featured show
  ];

  let viewDate = new Date(2026, 8, 1); // start on September 2026

  const isSameDate = (y, m, d, obj) => obj.year === y && obj.month === m && obj.day === d;

  function renderCalendar(date) {
    const year = date.getFullYear();
    const month = date.getMonth();

    monthTitle.textContent = `${monthNames[month]} ${year}`;
    calendarDays.innerHTML = '';

    const firstOfMonth = new Date(year, month, 1);
    // Convert Sunday(0)-Saturday(6) to Monday-first index (0-6)
    const startOffset = (firstOfMonth.getDay() + 6) % 7;
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const today = new Date();
    const isCurrentMonth = today.getFullYear() === year && today.getMonth() === month;

    for (let i = 0; i < startOffset; i++) {
      const blank = document.createElement('div');
      blank.setAttribute('aria-hidden', 'true');
      calendarDays.appendChild(blank);
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const cell = document.createElement('div');
      cell.textContent = day;

      if (isCurrentMonth && today.getDate() === day) {
        cell.classList.add('active');
      }
      if (showDates.some(sd => isSameDate(year, month, day, sd))) {
        cell.classList.add('event');
      }
      calendarDays.appendChild(cell);
    }
  }

  prevBtn.addEventListener('click', () => {
    viewDate.setMonth(viewDate.getMonth() - 1);
    renderCalendar(viewDate);
  });

  nextBtn.addEventListener('click', () => {
    viewDate.setMonth(viewDate.getMonth() + 1);
    renderCalendar(viewDate);
  });

  renderCalendar(viewDate);

  /* ---------- Booking form ---------- */
  const bookingForm = document.getElementById('bookingForm');
  const formMessage = document.getElementById('formMessage');

  bookingForm.addEventListener('submit', (e) => {
    e.preventDefault();

    if (!bookingForm.checkValidity()) {
      formMessage.textContent = 'Please fill in all required fields.';
      formMessage.style.color = '#d9161f';
      return;
    }

    const data = Object.fromEntries(new FormData(bookingForm).entries());
    console.log('Booking request submitted:', data);

    formMessage.textContent = `Thanks${data.name ? ', ' + data.name : ''} — your booking request has been sent. Management will get back to you soon.`;
    formMessage.style.color = '';
    bookingForm.reset();
  });

  /* ---------- Newsletter form ---------- */
  const newsletterForm = document.getElementById('newsletterForm');
  const newsletterMessage = document.getElementById('newsletterMessage');

  newsletterForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = newsletterForm.querySelector('input[type="email"]');

    if (!email.checkValidity() || !email.value) {
      newsletterMessage.textContent = 'Please enter a valid email address.';
      return;
    }

    console.log('Newsletter signup:', email.value);
    newsletterMessage.textContent = "You're in. Welcome to the infection.";
    newsletterForm.reset();
  });

  /* ---------- Add to cart ---------- */
  const cartToast = document.getElementById('cartToast');
  let toastTimer;

  document.querySelectorAll('.add-cart').forEach(button => {
    button.addEventListener('click', () => {
      const product = button.dataset.product || 'Item';
      cartToast.textContent = `${product} added to cart`;
      cartToast.classList.add('show');

      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => {
        cartToast.classList.remove('show');
      }, 2600);
    });
  });

});
