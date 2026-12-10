/* Brasa Training Club — interações da landing page */

// Número do WhatsApp da academia: só dígitos, com 55 + DDD (ex.: "5511999999999").
// Vazio nesta demonstração: o WhatsApp abre com a mensagem pronta para escolher o contato.
const WHATSAPP_NUMBER = '';

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Abertura: chama que voa até a logo ---------- */
const introFlame = document.querySelector('.intro-flame');
const introBackdrop = document.querySelector('.intro-backdrop');
const root = document.documentElement;

function endIntro() {
  root.classList.remove('intro', 'intro-playing');
  introFlame.remove();
  introBackdrop.remove();
}

if (!root.classList.contains('intro')) {
  endIntro();
} else {
  try { sessionStorage.setItem('brasa-intro', '1'); } catch (e) {}
  let leaving = false;

  const leave = () => {
    if (leaving || !introFlame.isConnected) return;
    leaving = true;
    root.classList.remove('intro-playing'); // hero começa a entrar enquanto a chama voa
    introBackdrop.classList.add('is-leaving');

    const mark = document.querySelector('.site-header .logo-mark').getBoundingClientRect();
    const r = introFlame.getBoundingClientRect();
    // posição da chama dentro do quadro do vídeo (medida nos frames: base em 77%, altura 60%)
    const ax = r.width * 0.502;
    const ay = r.height * 0.773;
    const scale = (mark.height * 0.75) / (r.height * 0.604);
    const dx = mark.left + mark.width / 2 - (r.left + ax);
    const dy = mark.top + mark.height * 0.84 - (r.top + ay); // base do desenho da logo
    introFlame.style.transformOrigin = `${ax}px ${ay}px`;

    const duration = 1200;
    const landed = `translate(${dx}px, ${dy}px) scale(${scale})`;
    introFlame.animate(
      [
        { transform: 'none', opacity: 1, easing: 'cubic-bezier(0.65, 0, 0.35, 1)' },
        { transform: landed, opacity: 1, offset: 0.8 }, // pousa na logo...
        { transform: landed, opacity: 0 }, // ...e se dissolve nela
      ],
      { duration, fill: 'forwards' }
    ).finished.then(endIntro, endIntro);
    setTimeout(() => root.classList.remove('intro'), duration * 0.8); // logo acende enquanto a chama some
  };

  // depois que a chama cresceu (~2,4 s do vídeo); clique ou Esc pula
  introFlame.addEventListener('timeupdate', () => { if (introFlame.currentTime >= 2.4) leave(); });
  introFlame.addEventListener('ended', leave);
  introFlame.addEventListener('error', endIntro);
  introBackdrop.addEventListener('click', leave);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') leave(); });
  setTimeout(leave, 6000); // rede lenta: não segura o visitante
  introFlame.play().catch(endIntro);
}

/* ---------- Vídeo de fundo do hero ---------- */
const heroVideo = document.querySelector('.hero-video');
const videoToggle = document.querySelector('.video-toggle');

function setVideoPaused(paused) {
  if (paused) heroVideo.pause();
  else heroVideo.play().catch(() => setVideoPaused(true));
  videoToggle.setAttribute('aria-pressed', String(paused));
  videoToggle.setAttribute('aria-label', paused ? 'Reproduzir vídeo de fundo' : 'Pausar vídeo de fundo');
}

if (heroVideo && videoToggle) {
  // toca sempre (decisão do cliente), inclusive com "reduzir movimento"; o botão permite pausar
  videoToggle.addEventListener('click', () => setVideoPaused(!heroVideo.paused));

  // economiza bateria: pausa quando o hero sai da tela (sem mudar a escolha do usuário)
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      if (videoToggle.getAttribute('aria-pressed') === 'true') return;
      if (entry.isIntersecting) heroVideo.play().catch(() => {});
      else heroVideo.pause();
    }).observe(heroVideo);
  }
}

/* ---------- Cabeçalho com fundo ao rolar ---------- */
const header = document.querySelector('.site-header');
const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 24);
onScroll();
window.addEventListener('scroll', onScroll, { passive: true });

/* ---------- Menu mobile ---------- */
const toggle = document.querySelector('.menu-toggle');
const menu = document.getElementById('menu');
const toggleLabel = toggle.querySelector('.menu-toggle-label');

function setMenu(open) {
  toggle.setAttribute('aria-expanded', String(open));
  toggleLabel.textContent = open ? 'Fechar' : 'Menu';
  menu.classList.toggle('is-open', open);
  document.body.classList.toggle('menu-open', open);
}

toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
menu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && menu.classList.contains('is-open')) {
    setMenu(false);
    toggle.focus();
  }
});
window.matchMedia('(min-width: 901px)').addEventListener('change', (e) => { if (e.matches) setMenu(false); });

/* ---------- Programas (acordeão + imagem em destaque) ---------- */
const programs = [...document.querySelectorAll('.program')];
const stageImgs = [...document.querySelectorAll('.program-stage img')];
const stageNum = document.querySelector('[data-stage-num]');
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');

function activateProgram(item) {
  programs.forEach((p) => {
    const on = p === item;
    p.classList.toggle('is-active', on);
    p.querySelector('.program-btn').setAttribute('aria-expanded', String(on));
  });
  const key = item.dataset.img;
  stageImgs.forEach((img) => img.classList.toggle('is-on', img.dataset.key === key));
  if (stageNum) stageNum.textContent = item.querySelector('.program-num').textContent;
}

programs.forEach((item) => {
  const btn = item.querySelector('.program-btn');
  btn.addEventListener('click', () => {
    // no celular o item aberto pode ser fechado; no desktop sempre há um ativo
    if (item.classList.contains('is-active') && !finePointer.matches) {
      item.classList.remove('is-active');
      btn.setAttribute('aria-expanded', 'false');
      return;
    }
    activateProgram(item);
  });
  btn.addEventListener('mouseenter', () => { if (finePointer.matches) activateProgram(item); });
});

/* ---------- Revelação ao rolar ---------- */
const reveals = document.querySelectorAll('.reveal');
if (reduceMotion || !('IntersectionObserver' in window)) {
  reveals.forEach((el) => el.classList.add('is-in'));
} else {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      }
    });
  }, { rootMargin: '0px 0px -12% 0px' });
  reveals.forEach((el) => io.observe(el));
}

/* ---------- Link ativo no menu ---------- */
const navLinks = [...document.querySelectorAll('.main-nav ul a')];
const sections = navLinks.map((a) => document.querySelector(a.getAttribute('href'))).filter(Boolean);
if ('IntersectionObserver' in window) {
  const navIO = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navLinks.forEach((a) => {
        if (a.getAttribute('href') === `#${entry.target.id}`) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      });
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  sections.forEach((s) => navIO.observe(s));
}

/* ---------- Formulário → WhatsApp ---------- */
const form = document.getElementById('lead-form');

function setError(field, message) {
  const wrap = field.closest('.field');
  const error = wrap.querySelector('.field-error');
  wrap.classList.toggle('has-error', Boolean(message));
  field.setAttribute('aria-invalid', message ? 'true' : 'false');
  error.textContent = message;
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const nome = form.elements.nome;
  const periodo = form.elements.periodo;
  const programa = form.querySelector('input[name="programa"]:checked');

  const nomeValue = nome.value.trim();
  setError(nome, nomeValue.length < 2 ? 'Informe seu nome para a equipe saber com quem fala.' : '');
  setError(periodo, periodo.value ? '' : 'Escolha o melhor período para treinar.');

  const firstInvalid = form.querySelector('[aria-invalid="true"]');
  if (firstInvalid) {
    firstInvalid.focus();
    return;
  }

  const message =
    `Olá! Meu nome é ${nomeValue} e quero agendar uma aula experimental na Brasa.\n` +
    `Programa de interesse: ${programa ? programa.value : 'não sei ainda'}\n` +
    `Melhor período: ${periodo.value}`;

  const base = WHATSAPP_NUMBER ? `https://wa.me/${WHATSAPP_NUMBER}` : 'https://wa.me/';
  window.open(`${base}?text=${encodeURIComponent(message)}`, '_blank', 'noopener');
});

['input', 'change'].forEach((type) => {
  form.addEventListener(type, (e) => {
    const field = e.target;
    if (field.getAttribute('aria-invalid') === 'true') {
      if ((field.name === 'nome' && field.value.trim().length >= 2) || (field.name === 'periodo' && field.value)) {
        setError(field, '');
      }
    }
  });
});
