/* =============================================
   BLACKPINK FAN BLOG — script.js
   Includes: Navbar, Carousel, Particles,
             Member Tabs, Scroll Reveal, Burger
   ============================================= */

document.addEventListener('DOMContentLoaded', () => {

  /* ============================================
     1. NAVBAR — scroll behaviour + hamburger
     ============================================ */
  const navbar    = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const navLinks  = document.querySelector('.nav-links');

  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 60);
  });

  hamburger.addEventListener('click', () => {
    const open = navLinks.classList.toggle('open');
    hamburger.querySelectorAll('span').forEach((s, i) => {
      s.style.transform = open
        ? [i === 0 ? 'rotate(45deg) translate(5px,5px)' : '',
           i === 1 ? 'opacity:0;' : '',
           i === 2 ? 'rotate(-45deg) translate(5px,-5px)' : ''][i]
        : '';
      if (i === 1) s.style.opacity = open ? '0' : '1';
    });
  });

  // Close menu when clicking a link
  navLinks.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      navLinks.classList.remove('open');
      hamburger.querySelectorAll('span').forEach(s => {
        s.style.transform = '';
        s.style.opacity   = '1';
      });
    });
  });

  /* ============================================
     2. CARRUSEL
     ============================================ */
  const slides     = Array.from(document.querySelectorAll('.carousel-slide'));
  const dotsWrap   = document.getElementById('carousel-dots');
  const prevBtn    = document.getElementById('prev-btn');
  const nextBtn    = document.getElementById('next-btn');
  let   currentIdx = 0;
  let   autoTimer  = null;

  // Build dots
  slides.forEach((_, i) => {
    const dot = document.createElement('button');
    dot.className = 'carousel-dot' + (i === 0 ? ' active' : '');
    dot.setAttribute('aria-label', `Slide ${i + 1}`);
    dot.addEventListener('click', () => goTo(i));
    dotsWrap.appendChild(dot);
  });

  function goTo(idx) {
    slides[currentIdx].classList.remove('active');
    dotsWrap.querySelectorAll('.carousel-dot')[currentIdx].classList.remove('active');

    currentIdx = (idx + slides.length) % slides.length;

    slides[currentIdx].classList.add('active');
    dotsWrap.querySelectorAll('.carousel-dot')[currentIdx].classList.add('active');
  }

  function startAuto() {
    clearInterval(autoTimer);
    autoTimer = setInterval(() => goTo(currentIdx + 1), 4500);
  }

  prevBtn.addEventListener('click', () => { goTo(currentIdx - 1); startAuto(); });
  nextBtn.addEventListener('click', () => { goTo(currentIdx + 1); startAuto(); });

  // Touch/swipe support
  let touchStartX = 0;
  const carousel = document.getElementById('carousel');
  carousel.addEventListener('touchstart', e => { touchStartX = e.changedTouches[0].clientX; }, { passive: true });
  carousel.addEventListener('touchend',   e => {
    const dx = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(dx) > 50) { dx < 0 ? goTo(currentIdx + 1) : goTo(currentIdx - 1); startAuto(); }
  });

  // Initialise first slide & auto-play
  slides[0].classList.add('active');
  startAuto();

  /* ============================================
     3. PARTÍCULAS ROSA — canvas
     ============================================ */
  const canvas = document.getElementById('particles-canvas');
  const ctx    = canvas.getContext('2d');
  let   W, H;

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  const COLORS = ['#FF2D78', '#FF69B4', '#FFB3CC', '#FF0066', '#D4AF37', '#CC0055'];

  class Particle {
    constructor() { this.reset(true); }
    reset(init) {
      this.x     = Math.random() * W;
      this.y     = init ? Math.random() * H : H + 10;
      this.size  = Math.random() * 2.5 + 0.5;
      this.speedY = -(Math.random() * 0.6 + 0.2);
      this.speedX = (Math.random() - 0.5) * 0.4;
      this.alpha = Math.random() * 0.6 + 0.2;
      this.color = COLORS[Math.floor(Math.random() * COLORS.length)];
      this.shape = Math.random() < 0.3 ? 'diamond' : 'circle';
    }
    update() {
      this.x += this.speedX;
      this.y += this.speedY;
      this.alpha -= 0.001;
      if (this.y < -10 || this.alpha <= 0) this.reset(false);
    }
    draw() {
      ctx.save();
      ctx.globalAlpha = this.alpha;
      ctx.fillStyle   = this.color;
      if (this.shape === 'circle') {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
      } else {
        const s = this.size * 2;
        ctx.translate(this.x, this.y);
        ctx.rotate(Math.PI / 4);
        ctx.fillRect(-s / 2, -s / 2, s, s);
      }
      ctx.restore();
    }
  }

  const particles = Array.from({ length: 90 }, () => new Particle());

  function animateParticles() {
    ctx.clearRect(0, 0, W, H);
    particles.forEach(p => { p.update(); p.draw(); });
    requestAnimationFrame(animateParticles);
  }
  animateParticles();

  /* ============================================
     4. SCROLL REVEAL (Intersection Observer)
     ============================================ */
  const revealEls = document.querySelectorAll('.reveal');

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        // Stagger siblings slightly
        const siblings = Array.from(entry.target.parentElement.querySelectorAll('.reveal'));
        const delay    = siblings.indexOf(entry.target) * 80;
        setTimeout(() => entry.target.classList.add('visible'), delay);
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  revealEls.forEach(el => revealObserver.observe(el));

  /* ============================================
     5. MEMBER TABS
     ============================================ */
  const tabs    = document.querySelectorAll('.member-tab');
  const bios    = document.querySelectorAll('.member-bio');

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.member;

      // Update tabs
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');

      // Update bios
      bios.forEach(bio => bio.classList.remove('active'));
      const targetBio = document.getElementById(`bio-${target}`);
      if (targetBio) targetBio.classList.add('active');
    });
  });

  /* ============================================
     6. FLOATING MUSIC BUTTON
     ============================================ */
  const floatBtn = document.getElementById('float-music');
  floatBtn.addEventListener('click', () => {
    const musicSection = document.getElementById('musica');
    musicSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });

  /* ============================================
     7. ACTIVE NAV LINK on scroll
     ============================================ */
  const sections = document.querySelectorAll('section[id]');
  const navAnchors = document.querySelectorAll('.nav-links a');

  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        navAnchors.forEach(a => {
          a.style.color = a.getAttribute('href') === `#${id}`
            ? 'var(--pink)' : '';
        });
      }
    });
  }, { threshold: 0.4 });

  sections.forEach(s => sectionObserver.observe(s));

  /* ============================================
     8. SONG ITEMS — hover sound wave activation
     ============================================ */
  document.querySelectorAll('.song-item').forEach(item => {
    item.addEventListener('mouseenter', () => {
      const waves = item.querySelectorAll('.song-wave span');
      waves.forEach((w, i) => {
        w.style.animationDelay = `${i * 0.08}s`;
      });
    });
  });

  /* ============================================
     9. PARALLAX HERO subtle effect
     ============================================ */
  const heroContent = document.querySelector('.hero-content');
  window.addEventListener('scroll', () => {
    const sy = window.scrollY;
    if (sy < window.innerHeight && heroContent) {
      heroContent.style.transform = `translateY(${sy * 0.18}px)`;
      heroContent.style.opacity   = `${1 - sy / 500}`;
    }
  });

  /* ============================================
     10. CURSOR GLOW effect
     ============================================ */
  const glow = document.createElement('div');
  glow.style.cssText = `
    position:fixed;pointer-events:none;z-index:9999;
    width:300px;height:300px;border-radius:50%;
    background:radial-gradient(circle,rgba(255,45,120,0.06) 0%,transparent 70%);
    transform:translate(-50%,-50%);
    transition:left .1s ease,top .1s ease;
    will-change:left,top;
  `;
  document.body.appendChild(glow);

  document.addEventListener('mousemove', e => {
    glow.style.left = e.clientX + 'px';
    glow.style.top  = e.clientY + 'px';
  });

  /* ============================================
     11. ALBUM CARDS — hover shimmer
     ============================================ */
  document.querySelectorAll('.album-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width  - 0.5) * 10;
      const y = ((e.clientY - rect.top)  / rect.height - 0.5) * 10;
      card.style.transform = `translateY(-6px) rotateX(${-y}deg) rotateY(${x}deg)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });

  /* ============================================
     12. GLITTER burst on click
     ============================================ */
  document.addEventListener('click', e => {
    createGlitter(e.clientX, e.clientY);
  });

  function createGlitter(cx, cy) {
    const count  = 8;
    const colors = ['#FF2D78','#FF69B4','#FFD700','#FF9EC2','#fff'];
    for (let i = 0; i < count; i++) {
      const dot   = document.createElement('div');
      const color = colors[Math.floor(Math.random() * colors.length)];
      const angle = (360 / count) * i;
      const dist  = 40 + Math.random() * 40;
      const size  = 4 + Math.random() * 4;

      dot.style.cssText = `
        position:fixed;pointer-events:none;z-index:9999;
        width:${size}px;height:${size}px;border-radius:50%;
        background:${color};
        left:${cx}px;top:${cy}px;
        transform:translate(-50%,-50%);
        transition:all 0.6s ease-out;
        box-shadow:0 0 6px ${color};
      `;
      document.body.appendChild(dot);

      requestAnimationFrame(() => {
        const rad = (angle * Math.PI) / 180;
        dot.style.left    = `${cx + Math.cos(rad) * dist}px`;
        dot.style.top     = `${cy + Math.sin(rad) * dist}px`;
        dot.style.opacity = '0';
        dot.style.transform = 'translate(-50%,-50%) scale(0.2)';
      });

      setTimeout(() => dot.remove(), 700);
    }
  }

  /* ============================================
     13. Timeline items — progressive reveal
     ============================================ */
  const timelineItems = document.querySelectorAll('.timeline-item');
  const tlObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        const allItems = document.querySelectorAll('.timeline-item');
        const idx = Array.from(allItems).indexOf(entry.target);
        setTimeout(() => {
          entry.target.style.opacity   = '1';
          entry.target.style.transform = 'translateX(0)';
        }, idx * 120);
        tlObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.3 });

  timelineItems.forEach(item => {
    item.style.opacity   = '0';
    item.style.transform = 'translateX(-20px)';
    item.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
    tlObserver.observe(item);
  });

  /* ============================================
     14. Song items — entrance stagger
     ============================================ */
  const songItems = document.querySelectorAll('.song-item');
  const songObserver = new IntersectionObserver((entries) => {
    if (entries.some(e => e.isIntersecting)) {
      songItems.forEach((item, i) => {
        setTimeout(() => {
          item.style.opacity   = '1';
          item.style.transform = 'translateX(0)';
        }, i * 80);
      });
      songObserver.disconnect();
    }
  }, { threshold: 0.1 });

  songItems.forEach(item => {
    item.style.opacity   = '0';
    item.style.transform = 'translateX(-30px)';
    item.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
  });

  if (songItems.length) songObserver.observe(songItems[0]);

  /* ============================================
     15. Debut year counter animation
     ============================================ */
  // Animate any stat-like values on the hero area
  function animateValue(el, start, end, duration) {
    let startTime = null;
    function step(timestamp) {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      el.textContent = Math.floor(progress * (end - start) + start);
      if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  /* ============================================
     16. Pink noise texture overlay on header
     ============================================ */
  // Already handled via CSS radial gradients and canvas particles

  console.log(
    '%c♦ BLACKPINK IN YOUR AREA ♦',
    'color:#FF2D78;font-size:18px;font-weight:bold;font-family:serif;' +
    'text-shadow:0 0 10px #FF2D78;'
  );
  console.log(
    '%cFan Blog · Made with ♥ for BLINKs',
    'color:#FF9EC2;font-size:12px;'
  );

});       /* ============================================
     0. SPOTIFY AUTOPLAY + CARGA INMEDIATA (VERSIÓN CORREGIDA)
     ============================================ */

  let spotifyController = null;
  let userHasInteracted = false;
  let playerReady = false;
  let spotifyInitialized = false;

  // Cargar el script de la API de Spotify dinámicamente
  function loadSpotifyAPI() {
    return new Promise((resolve, reject) => {
      if (window.SpotifyIframeApi) {
        resolve(window.SpotifyIframeApi);
        return;
      }
      
      const script = document.createElement('script');
      script.src = 'https://open.spotify.com/embed/iframe-api/v1';
      script.async = true;
      script.onload = () => {
        console.log('✅ Spotify API cargada');
        resolve(window.SpotifyIframeApi);
      };
      script.onerror = reject;
      document.head.appendChild(script);
    });
  }

  // Inicializar el reproductor INMEDIATAMENTE (sin esperar scroll)
  async function initSpotifyPlayerImmediately() {
    try {
      await loadSpotifyAPI();
      
      const container = document.getElementById('spotify-controlable-container');
      if (!container) {
        console.error('❌ No se encontró el contenedor');
        return;
      }
      
      // Limpiar por si acaso
      container.innerHTML = '';
      
      // Crear un div interno para que Spotify lo use
      const playerDiv = document.createElement('div');
      playerDiv.id = 'spotify-player-div';
      container.appendChild(playerDiv);
      
      const options = {
        uri: 'spotify:playlist:1SMz2n4wzDQyf3aEELihYl', // Tu playlist
        height: 380,
        width: '100%'
      };
      
      const callback = (EmbedController) => {
        spotifyController = EmbedController;
        playerReady = true;
        spotifyInitialized = true;
        console.log('🎵 Spotify Controller listo y cargado inmediatamente');
        
        // Si el usuario ya había hecho clic antes de que cargara, reproducir
        if (userHasInteracted) {
          console.log('🎵 Usuario ya interactuó, reproduciendo...');
          try {
            spotifyController.play();
          } catch(e) {
            console.log('Error al reproducir:', e);
          }
        }
      };
      
      window.onSpotifyIframeApiReady = (IFrameAPI) => {
        console.log('🎵 Creando reproductor de Spotify...');
        IFrameAPI.createController(playerDiv, options, callback);
      };
      
      if (window.SpotifyIframeApi) {
        window.onSpotifyIframeApiReady(window.SpotifyIframeApi);
      }
      
    } catch (error) {
      console.error('❌ Error cargando Spotify:', error);
    }
  }

  // LLAMAR LA FUNCIÓN INMEDIATAMENTE (apenas cargue la página)
  // Esto hace que Spotify se cargue en segundo plano sin esperar scroll
  initSpotifyPlayerImmediately();

  // Función para reproducir
  function tryToPlayMusic() {
    userHasInteracted = true;
    
    if (spotifyController && playerReady) {
      console.log('🎵 Reproduciendo música...');
      try {
        spotifyController.play();
        showToast('🎶 ¡Música activada! Disfruta BLACKPINK 🎶');
      } catch (error) {
        console.error('Error al reproducir:', error);
        showToast('🔊 Haz clic en el botón de play en Spotify');
      }
    } else if (!spotifyInitialized) {
      console.log('⏳ Spotify aún inicializando, esperando...');
      showToast('🎵 Cargando Spotify, espera un momento...');
      
      // Esperar hasta que esté listo
      const waitInterval = setInterval(() => {
        if (spotifyController && playerReady) {
          clearInterval(waitInterval);
          try {
            spotifyController.play();
            showToast('🎶 ¡Música activada!');
            console.log('✅ Reproducción después de espera');
          } catch(e) {}
        }
      }, 200);
      
      // Timeout de seguridad
      setTimeout(() => clearInterval(waitInterval), 5000);
    } else {
      console.log('⚠️ Spotify no está listo aún');
      showToast('🎵 Spotify cargando, intenta de nuevo en un momento');
    }
  }

  // Toast flotante
  function showToast(message) {
    const oldToasts = document.querySelectorAll('.spotify-toast');
    oldToasts.forEach(t => t.remove());
    
    const toast = document.createElement('div');
    toast.className = 'spotify-toast';
    toast.textContent = message;
    toast.style.cssText = `
      position: fixed;
      bottom: 100px;
      left: 50%;
      transform: translateX(-50%);
      background: rgba(0,0,0,0.95);
      backdrop-filter: blur(10px);
      color: var(--pink);
      padding: 12px 24px;
      border-radius: 40px;
      font-size: 0.85rem;
      font-weight: 600;
      letter-spacing: 0.05em;
      border: 1px solid var(--pink);
      z-index: 10000;
      white-space: nowrap;
      font-family: var(--font-body);
      box-shadow: 0 4px 20px rgba(255,45,120,0.4);
      pointer-events: none;
    `;
    document.body.appendChild(toast);
    
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(-50%) translateY(20px)';
      toast.style.transition = 'all 0.4s ease';
      setTimeout(() => toast.remove(), 400);
    }, 3000);
  }

  // Botón "Descubrir su historia"
  const btnHistoria = document.getElementById('btnDescubrirHistoria');
  if (btnHistoria) {
    btnHistoria.addEventListener('click', (e) => {
      e.preventDefault();
      tryToPlayMusic();
      
      setTimeout(() => {
        const historiaSection = document.getElementById('historia');
        if (historiaSection) {
          historiaSection.scrollIntoView({ behavior: 'smooth' });
        }
      }, 150);
    });
  }

  // Clic global como respaldo
  let globalClickRegistered = false;
  document.body.addEventListener('click', () => {
    if (!userHasInteracted && !globalClickRegistered) {
      globalClickRegistered = true;
      userHasInteracted = true;
      if (spotifyController && playerReady) {
        try {
          spotifyController.play();
        } catch(e) {}
      }
    }
  });