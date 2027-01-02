/* =========================================================
   시동월드 — Sidong World
   라디오(LP 플레이어) · 방명록 · 작은 연출들
   ========================================================= */
(function () {
  'use strict';

  /* ── 작은 도구들 ─────────────────────────────────────── */
  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $$(sel, ctx) {
    return Array.prototype.slice.call((ctx || document).querySelectorAll(sel));
  }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }

  function formatTime(sec) {
    if (!isFinite(sec) || sec < 0) sec = 0;
    sec = Math.floor(sec);
    var h = Math.floor(sec / 3600);
    var m = Math.floor((sec % 3600) / 60);
    var s = sec % 60;
    if (h > 0) return h + ':' + pad2(m) + ':' + pad2(s);
    return m + ':' + pad2(s);
  }

  function readStore(key) {
    try { return window.localStorage.getItem(key); } catch (e) { return null; }
  }
  function writeStore(key, val) {
    try { window.localStorage.setItem(key, val); return true; } catch (e) { return false; }
  }
  function readJSON(key, fallback) {
    var raw = readStore(key);
    if (!raw) return fallback;
    try {
      var parsed = JSON.parse(raw);
      return parsed == null ? fallback : parsed;
    } catch (e) { return fallback; }
  }

  var toastTimer = null;
  function toast(message) {
    var box = $('#toast');
    if (!box) return;
    box.textContent = message;
    box.classList.add('is-on');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      box.classList.remove('is-on');
    }, 2600);
  }

  /* ── 헤더 · 모바일 메뉴 ──────────────────────────────── */
  (function header() {
    var el = $('.site-header');
    var toggle = $('#nav-toggle');
    var nav = $('#nav');
    if (!el) return;

    function onScroll() {
      if (window.scrollY > 18) el.classList.add('is-scrolled');
      else el.classList.remove('is-scrolled');
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    if (!toggle || !nav) return;
    var label = toggle.querySelector('.visually-hidden');

    function closeNav() {
      nav.classList.remove('is-open');
      el.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
      if (label) label.textContent = '메뉴 열기';
    }

    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      el.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (label) label.textContent = open ? '메뉴 닫기' : '메뉴 열기';
    });

    nav.addEventListener('click', function (e) {
      if (e.target && e.target.tagName === 'A') closeNav();
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeNav();
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 860) closeNav();
    });
  })();

  /* ── 히어로의 '라디오 켜기' ───────────────────────────── */
  (function heroPlay() {
    var btn = $('#hero-play');
    if (!btn) return;
    btn.addEventListener('click', function () {
      if (typeof window.sidongRadioPlay === 'function') window.sidongRadioPlay();
    });
  })();

  /* ── 히어로 시계 ─────────────────────────────────────── */
  (function heroClock() {
    var el = $('#hero-clock');
    if (!el) return;
    var DAYS = ['일', '월', '화', '수', '목', '금', '토'];

    function partOfDay(h) {
      if (h < 5) return '새벽';
      if (h < 9) return '아침';
      if (h < 12) return '오전';
      if (h < 14) return '점심';
      if (h < 18) return '오후';
      if (h < 21) return '저녁';
      return '밤';
    }

    function tick() {
      var d = new Date();
      var h = d.getHours();
      var m = d.getMinutes();
      var h12 = h % 12 === 0 ? 12 : h % 12;
      el.textContent = (d.getMonth() + 1) + '월 ' + d.getDate() + '일 ' +
        DAYS[d.getDay()] + '요일 · ' + partOfDay(h) + ' ' + h12 + '시' +
        (m ? ' ' + m + '분' : '') + ' — 라디오를 켜기 좋은 시간';
    }
    tick();
    window.setInterval(tick, 30000);
  })();

  /* ── 눈 내리는 배경 ─────────────────────────────────── */
  (function snow() {
    var canvas = $('#snow');
    if (!canvas) return;
    var ctx = canvas.getContext ? canvas.getContext('2d') : null;
    if (!ctx) return;

    var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
    if (reduced && reduced.matches) return;

    var flakes = [];
    var w = 0, h = 0;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var raf = null;

    function newFlake(anywhere) {
      var r = Math.random() * 1.4 + 0.5;
      return {
        x: Math.random() * w,
        y: anywhere ? Math.random() * h : -12,
        r: r,
        vy: r * 0.24 + 0.14,
        vx: (Math.random() - 0.5) * 0.22,
        drift: Math.random() * Math.PI * 2,
        alpha: Math.random() * 0.4 + 0.2
      };
    }

    function build() {
      var count = Math.min(70, Math.max(18, Math.round(w / 22)));
      flakes = [];
      for (var i = 0; i < count; i++) flakes.push(newFlake(true));
    }

    function resize() {
      w = canvas.clientWidth || window.innerWidth;
      h = canvas.clientHeight || window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      build();
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i];
        f.drift += 0.008;
        f.x += f.vx + Math.sin(f.drift) * 0.22;
        f.y += f.vy;

        if (f.y > h + 10 || f.x < -24 || f.x > w + 24) {
          flakes[i] = newFlake(false);
          flakes[i].x = Math.random() * w;
          continue;
        }
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,250,240,' + f.alpha.toFixed(2) + ')';
        ctx.fill();
      }
      raf = window.requestAnimationFrame(draw);
    }

    function start() {
      if (raf !== null) return;
      raf = window.requestAnimationFrame(draw);
    }
    function stop() {
      if (raf === null) return;
      window.cancelAnimationFrame(raf);
      raf = null;
    }

    resize();
    start();

    var resizeTimer = null;
    window.addEventListener('resize', function () {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(resize, 220);
    });

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) stop();
      else start();
    });
  })();

  /* ── 스크롤 등장 ─────────────────────────────────────── */
  (function reveal() {
    var items = $$('.reveal');
    if (!items.length) return;

    if (!('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('in'); });
      return;
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.remove('is-hidden');
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.06 });

    items.forEach(function (el) {
      el.classList.add('is-hidden');
      io.observe(el);
    });
  })();

  /* ── 시동 라디오 ─────────────────────────────────────── */
  (function radio() {
    var tracksEl = $('#tracks');
    if (!tracksEl) return;

    /* 실제 업로드된 영상만 넣습니다. (유튜브 영상 ID) */
    var tracks = [
      {
        id: 'XZ1x9XsvJFo',
        title: '☕ 90년대 감성 가득, 따뜻한 카페에서 듣는 팝송 14곡',
        full: '☕ 90년대 감성 가득, 따뜻한 카페에서 듣는 팝송 14곡',
        meta: '45:34 · 90년대 감성 카페 팝송 14곡 · 어쿠스틱 팝·90s 소프트 R&B·재즈 팝·포크 팝·소피스티 팝·드림팝 · 78~100 BPM · 따뜻한 카페 수채화 14장 · 영어 가사·한글 번역 자막',
        badge: '90년대 감성 카페 팝송 · 14곡',
        dur: '45:34',
        kind: 'music',
        thumb: 'track-cafe-pop-90s-14.jpg'
      },
      {
        id: 'h8_4FlcWR4s',
        title: '☕ 카페 배경음악 50분 | 잔잔한 연주 12곡 — 가사 없는 포근한 카페 BGM (고음질)',
        full: '☕ 카페 배경음악 50분 | 잔잔한 연주 12곡 — 가사 없는 포근한 카페 BGM (고음질)',
        meta: '50:00 · 카페 배경음악 · 가사 없는 연주 12곡 · 새로 만든 인스트루멘털 12곡을 이은 50분 · 수채화 카페',
        badge: '카페 배경음악 · 50분',
        dur: '50:00',
        kind: 'music',
        thumb: 'track-mail-cafe-bgm-50m-jan2.jpg'
      },
      {
        id: 'FWFnzxBMeu8',
        title: '☕ 따뜻한 팝송 13곡 모음 | 카페에 흐르는 포근한 겨울 팝 42분 (고음질)',
        full: '☕ 따뜻한 팝송 13곡 모음 | 카페에 흐르는 포근한 겨울 팝 42분 (고음질)',
        meta: '42:13 · 따뜻한 팝송 13곡 · 영어 가사 보컬 · 어쿠스틱 팝·듀엣·발라드 · 2.5초 크로스페이드',
        badge: '따뜻한 팝송 · 13곡',
        dur: '42:13',
        kind: 'music',
        thumb: 'track-mail-warm-pop-13-jan2.jpg'
      },
      {
        id: 'R1_wvmvxUJE',
        title: '☕ 빌보드 발라드 감성 미디엄 팝송 14곡 | 조용한 카페에 흐르는 잔잔한 팝 51분 (고음질)',
        full: '☕ 빌보드 발라드 감성 미디엄 팝송 14곡 | 조용한 카페에 흐르는 잔잔한 팝 51분 (고음질)',
        meta: '51:34 · 빌보드 발라드 감성 미디엄 팝송 14곡 · 영어 가사 보컬 · 2.5초 크로스페이드 · 따뜻한 카페 수채화 4장면',
        badge: '빌보드 발라드 팝송 · 14곡',
        dur: '51:34',
        kind: 'music',
        thumb: 'track-mail-billboard-pop-14.jpg'
      },
      {
        id: 'tA5AxGtB33s',
        title: '☕ 2027 새해 첫날, 조용한 카페에서 듣는 잔잔한 팝송 14곡',
        full: '☕ 2027 새해 첫날, 조용한 카페에서 듣는 잔잔한 팝송 14곡',
        meta: '46:02 · 잔잔한 카페 팝송 14곡 · 어쿠스틱·재즈·보사노바·소프트 R&B·포크·드림팝 · 75~100 BPM · 따뜻한 카페 수채화 14장 · 영어 가사·한글 번역 자막',
        badge: '잔잔한 카페 팝송 · 14곡',
        dur: '46:02',
        kind: 'music',
        thumb: 'track-cafe-pop-14-46m.jpg'
      },
      {
        id: 'sLb8qCyhEqw',
        title: '🌿 지브리 감성 카페 팝송 13곡 | 언덕 위 빵집·바다 열차·구름 위 정원 (고음질)',
        full: '🌿 지브리 감성 카페 팝송 13곡 | 언덕 위 빵집·바다 열차·구름 위 정원 (고음질)',
        meta: '46:20 · 지브리 감성 카페 팝송 13곡 · Suno 유료 마스터 6곡 + 오리지널 7곡 · 언덕 위 빵집부터 구름 위 정원까지 · 동화풍 수채화 13장 · 가사·번역 자막',
        badge: '지브리 감성 카페 팝송 · 13곡',
        dur: '46:20',
        kind: 'music',
        thumb: 'track-ghibli-cafe-pop-46m.jpg'
      },
      {
        id: 'AotpIBMd4-A',
        title: '✨ 동화 팝송 43분 | 호수 아래 왕국·한밤의 가면무도회·달맞이꽃 용 11곡 (Full Album)',
        full: '✨ 동화 팝송 43분 | 호수 아래 왕국·한밤의 가면무도회·달맞이꽃 용 11곡 (Full Album)',
        meta: '43:00 · 2027 동화 팝송 풀앨범 11곡 · 전곡 Suno 유료 마스터 · 호수 아래 왕국부터 황금빛 건초더미까지 · 동화풍 수채화 11장 · 가사·번역 자막',
        badge: '2027 동화 팝송 · 11곡',
        dur: '43:00',
        kind: 'music',
        thumb: 'track-fairytale-pop-43m.jpg'
      },
      {
        id: 'Vc7tHGRGhTA',
        title: '❄️ 겨울·새해 동화 팝송 42분 | 창가의 눈꽃·벽난로와 너·Happy New Year 11곡 (Full Album Vol.2)',
        full: '❄️ 겨울·새해 동화 팝송 42분 | 창가의 눈꽃·벽난로와 너·Happy New Year 11곡 (Full Album Vol.2)',
        meta: '41:13 · 겨울·새해 동화 팝송 Vol.2 · Suno 유료 마스터 11곡 · 창가의 눈꽃부터 사과나무 해먹까지 · 가사·번역 자막',
        badge: '겨울·새해 동화 팝송 · Vol.2',
        dur: '41:13',
        kind: 'music',
        thumb: 'track-winter-fairytale-pop-42m.jpg'
      },
      {
        id: 'mNWHbC9kXtY',
        title: '☕ 카페 배경음악 50분 | 새해 첫날 잔잔한 연주 12곡 — 가사 없는 포근한 카페 BGM (고음질)',
        full: '☕ 카페 배경음악 50분 | 새해 첫날 잔잔한 연주 12곡 — 가사 없는 포근한 카페 BGM (고음질)',
        meta: '50:00 · 카페 배경음악 · 가사 없는 연주 12곡 · 새해 첫날 새로 만든 인스트루멘털 11곡을 이은 50분 · 수채화 카페',
        badge: '카페 배경음악 · 50분',
        dur: '50:00',
        kind: 'music',
        thumb: 'track-mail-cafe-bgm-50m-jan1.jpg'
      },
      {
        id: 'Ikv9vwwZPUs',
        title: '☕ 따뜻한 팝송 13곡 모음 | 1월 1일 새해 아침, 카페에 흐르는 포근한 겨울 팝 43분 (고음질)',
        full: '☕ 따뜻한 팝송 13곡 모음 | 1월 1일 새해 아침, 카페에 흐르는 포근한 겨울 팝 43분 (고음질)',
        meta: '42:40 · 따뜻한 팝송 13곡 · 영어 가사 보컬 · 어쿠스틱 팝·자장가·듀엣·발라드 · 2.5초 크로스페이드',
        badge: '따뜻한 팝송 · 13곡',
        dur: '42:40',
        kind: 'music',
        thumb: 'track-mail-warm-pop-13-jan1.jpg'
      },
      {
        id: 'fwDso80nfKc',
        title: '🌱 작은 시작이 큰 노래가 될 거야 | 2027 새해 응원 지브리 감성 팝송 (Full Ver.)',
        full: '🌱 작은 시작이 큰 노래가 될 거야 | 2027 새해 응원 지브리 감성 팝송 (Full Ver.)',
        meta: '4:02 · 새해 응원 팝송 · 지브리 감성 미디엄 템포 오케스트럴 팝 · 맑고 다정한 여성 보컬 · 피아노와 현악기 · 한국어 가사 자막',
        badge: '새해 응원 · 지브리 팝송',
        dur: '4:02',
        kind: 'music',
        thumb: 'track-newyear-ghibli-1.jpg'
      },
      {
        id: 'gzzl7OlB1Zw',
        title: '🌸 봄을 닮은 발걸음 | 2027 새해 응원 지브리 감성 팝송 (Full Ver.)',
        full: '🌸 봄을 닮은 발걸음 | 2027 새해 응원 지브리 감성 팝송 (Full Ver.)',
        meta: '3:27 · 새해 응원 팝송 · 지브리 감성 미디엄 템포 팝송 · 맑고 부드러운 남성 보컬 · 어쿠스틱 기타·아코디언·피아노·현악기 · 한국어 가사 자막',
        badge: '새해 응원 · 지브리 팝송',
        dur: '3:27',
        kind: 'music',
        thumb: 'track-newyear-ghibli-2.jpg'
      },
      {
        id: 'nxJLQklMmGY',
        title: '☕ 카페 배경음악 50분 | 가사 없는 잔잔한 연주 12곡 — 재즈 피아노·보사노바·로파이·스윙 재즈·색소폰 (고음질)',
        full: '☕ 카페 배경음악 50분 | 가사 없는 잔잔한 연주 12곡 — 재즈 피아노·보사노바·로파이·스윙 재즈·색소폰 (고음질)',
        meta: '50:00 · 카페 배경음악 · 가사 없는 연주 12곡 · 재즈 피아노 트리오·보사노바·로파이 칠홉·펠트 피아노·스윙 재즈·색소폰·포크 기타·아코디언 왈츠·앰비언트 기타 · 끊김 없는 50분',
        badge: '카페 배경음악 · 50분',
        dur: '50:00',
        kind: 'music',
        thumb: 'track-mail-cafe-bgm-50m.jpg'
      },
      {
        id: '4AsZR9HmSb4',
        title: '☕ 따뜻한 팝송 13곡 모음 | 12월의 마지막 밤, 카페에 흐르는 포근한 겨울 팝 43분 (고음질)',
        full: '☕ 따뜻한 팝송 13곡 모음 | 12월의 마지막 밤, 카페에 흐르는 포근한 겨울 팝 43분 (고음질)',
        meta: '42:31 · 따뜻한 팝송 13곡 · 영어 가사 보컬 · 어쿠스틱 팝·포크팝·왈츠·발라드·듀엣 · 2.5초 크로스페이드',
        badge: '따뜻한 팝송 · 13곡',
        dur: '42:31',
        kind: 'music',
        thumb: 'track-mail-warm-pop-13.jpg'
      },
      {
        id: '-J4YtFrTeu0',
        title: '🌹 클래식 동화 팝송 45분 | 촛불 왈츠·유리 피아노·별이 떨어진 밤 13곡 (고음질)',
        full: '🌹 클래식 동화 팝송 45분 | 촛불 왈츠·유리 피아노·별이 떨어진 밤 13곡 (고음질)',
        meta: '44:58 · 클래식 동화 팝송 13곡 · 오케스트라 왈츠·재즈 스탠더드·보사노바·하프·첼레스타 · 남녀 듀엣·여성·남성 보컬 · Suno 유료 4곡 + 무료 9곡 · 3초 크로스페이드',
        badge: '클래식 동화 팝송 · 13곡',
        dur: '44:58',
        kind: 'music',
        thumb: 'track-classic-fairytale-pop-45m.jpg'
      },
      {
        id: 'XYW6EoBxWEw',
        title: '🌹 사랑의 클래식 팝송 14곡 모음 | 오케스트라·재즈·왈츠 로맨틱 러브송 41분',
        full: '🌹 사랑의 클래식 팝송 14곡 모음 | 오케스트라·재즈·왈츠 로맨틱 러브송 41분',
        meta: '40:48 · 클래식 팝송 14곡 · 오케스트라·재즈·왈츠·보사노바·올드팝 · 여성·남성·듀엣·소프라노·바리톤 보컬 · 2.5초 크로스페이드',
        badge: '클래식 팝송 · 14곡',
        dur: '40:48',
        kind: 'music',
        thumb: 'track-mail-classic-love-pop-14.jpg'
      },
      {
        id: 'J18q2u_RVYM',
        title: '🌙 깊고 편안한 밤을 위한 30분 수면 음악 | 가사 없는 힐링 연주 BGM',
        full: '🌙 깊고 편안한 밤을 위한 30분 수면 음악 | 가사 없는 힐링 연주 BGM',
        meta: '30:00 · 수면 연주 · 펠트 피아노·하프·셀레스타·플루트·첼로·어쿠스틱 기타 8곡 · 50~60 BPM · 3.75초 크로스페이드',
        badge: '수면음악 · 30분',
        dur: '30:00',
        kind: 'music',
        thumb: 'track-mail-sleep-music-30m.jpg'
      },
      {
        id: 'yMgYc5x-wRM',
        title: '💜 밤에 너와 함께할 로맨틱 팝 12곡 (80~105 BPM 심야 러브송 36:55) — 37분 연속재생',
        full: '💜 밤에 너와 함께할 로맨틱 팝 12곡 | 80~105 BPM 미디엄 템포 심야 러브송 37분 (고음질)',
        meta: '36:55 · 미디엄 템포 로맨틱 팝 · 어쿠스틱 기타·펠트 피아노·로즈·스트링·브러시 드럼 · 여성·남성·듀엣 보컬 12곡 · 3초 크로스페이드',
        badge: '밤의 로맨틱 팝 · 37분',
        dur: '36:55',
        kind: 'music',
        thumb: 'track-night-romantic-pop-12.jpg'
      },
      {
        id: 'fs1y6OUy4_I',
        title: '🌙 잠들기 전, 비 내리는 겨울밤의 몽환적인 앰비언트 수면음악 1시간 — 59분 연속재생',
        full: '🌙 잠들기 전, 비 내리는 겨울밤의 몽환적인 앰비언트 수면음악 1시간 | 깊은 잠·심야 BGM 19곡 (고음질)',
        meta: '59:08 · 수면 앰비언트 · 아날로그 신스·테르민·펠트 피아노·카세트 루프 연주곡 19곡 · 3초 크로스페이드',
        badge: '잠들기 전 수면음악 · 1시간',
        dur: '59:08',
        kind: 'music',
        thumb: 'track-dreamy-ambient-sleep-1h.jpg'
      },
      {
        id: 'wuP97Rkiif4',
        title: '🌙 네온 아래 둘만의 밤 — 끈적하고 섹시한 한국 R&B 팝 (Full Ver.)',
        full: '🌙 네온 아래, 둘만의 밤 | 끈적하고 섹시한 한국 R&B 팝 (Full Ver.)',
        meta: '3:52 · 한국 R&B 팝 · 82 BPM · 여성 보컬 · Suno 오리지널 · 수채화 일러스트 MV + 한국어 가사 자막',
        badge: '한국 R&B 팝 · 82 BPM',
        dur: '3:52',
        kind: 'music',
        thumb: 'track-neon-night-rnb-full.jpg'
      },
      {
        id: '5xAc7yIN_tQ',
        title: '💘 2027년, 사랑이 이루어질 것 같은 동화 같은 로맨틱 팝 — 42분 연속재생',
        full: '💘 2027년, 사랑이 이루어질 것 같은 동화 같은 로맨틱 팝 42분 | 새해의 설렘·러브 팝송 14곡 (고음질)',
        meta: '41:41 · Suno 유료 4곡 + 오리지널 무료 10곡 = 14곡 · 3초 크로스페이드 · 영어 보컬 + 가사·번역 자막',
        badge: '동화 같은 로맨틱 팝 · 14곡',
        dur: '41:41',
        kind: 'music',
        thumb: 'track-2027-romantic-fairytale-42m.jpg'
      },
      {
        id: 'SNoYKkKTZNg',
        title: '❄️ 일요일 오후, 눈 그친 창가 유리 하프 & 첼레스타 카페 1시간 — 61분 연속재생',
        full: '❄️ 일요일 오후, 눈 그친 창가 유리 하프 & 첼레스타 카페 1시간 | 늦은 주말 독서·휴식 BGM 19곡 (고음질)',
        meta: '1:01:09 · 콘서트 하프·첼레스타·뮤직박스·글로켄슈필·플루트 연주곡 19곡 · 3초 크로스페이드',
        badge: '일요일 오후 · WINTER HARP',
        dur: '1:01:09',
        kind: 'music',
        thumb: 'track-sunday-frost-harp-1h.jpg'
      },
      {
        id: 'N-W6d6VgG5c',
        title: '🌙 잠들기 전, 비 젖은 도시의 네온 — 몽환적인 앰비언트 수면음악 27분',
        full: '🌙 잠들기 전, 비 젖은 도시의 네온 | 몽환적인 앰비언트 수면음악 27분 · 아날로그 신스와 테르민 (8곡)',
        meta: '27:03 · 아날로그 신스·테르민·펠트 피아노·테이프 루프 수면 앰비언트 8곡 · 3초 크로스페이드',
        badge: '잠들기 전 수면음악 · AMBIENT',
        dur: '27:03',
        kind: 'music',
        thumb: 'track-winter-neon-ambient-25m.jpg'
      },
      {
        id: 'lIXKLSSWQJY',
        title: '🎄 길거리에 울려퍼지는 신나는 크리스마스 캐롤 15곡 — 48분 연속재생',
        full: '🎄 길거리에 울려퍼지는 신나는 크리스마스 캐롤 15곡 | Under the Mistletoe Tonight 포함 연말·매장·파티 팝송',
        meta: '48:42 · 길거리 캐럴 9곡 + Under the Mistletoe Tonight + 새 오리지널 캐럴 5곡 · 총 15곡 · 2초 크로스페이드 · 가사·번역 자막',
        badge: '길거리 캐롤 · 15곡',
        dur: '48:42',
        kind: 'music',
        thumb: 'track-street-carol-15-2026.jpg'
      },
      {
        id: 'SwRqUZ-Iquk',
        title: '토요일 밤, 눈 내리는 창가 미드나잇 로즈 피아노 & 웜 재즈 카페 1시간',
        full: '🌙 토요일 밤, 눈 내리는 창가 미드나잇 로즈 피아노 & 웜 재즈 카페 1시간 | 심야 독서·휴식 BGM 19곡 (고음질)',
        meta: '1:01:21 · 로즈 일렉트릭 피아노·테너 색소폰·플룻·업라이트 베이스·브러시 드럼 연주곡 19곡 · 3초 크로스페이드',
        badge: '토요일 밤 · MIDNIGHT RHODES',
        dur: '1:01:21',
        kind: 'music',
        thumb: 'track-sat-midnight-rhodes-1h.jpg'
      },
      {
        id: 'h45P9dLl8co',
        title: '[9분 명작 요약] 사랑보다 깊은 집착과 구원의 서사시 《폭풍의 언덕》 | 에밀리 브론테',
        full: '[9분 명작 요약] 사랑보다 깊은 집착과 구원의 서사시 《폭풍의 언덕》 | 에밀리 브론테 · 히스클리프와 캐서린의 비극',
        meta: '8:36 · 에밀리 브론테, 사랑보다 깊은 집착과 구원의 서사시 · 나레이션과 자막 · 수채화풍 일러스트 12장',
        badge: '명작 요약',
        dur: '8:36',
        kind: 'story',
        thumb: 'track-wuthering-heights-summary.jpg'
      },
      {
        id: 'zaRtJ4SQMjs',
        title: '별이 내려오는 밤의 동화 — 디즈니 감성 시네마틱 팝송 45분',
        full: '✨ 별이 내려오는 밤의 동화 OST 팝송 45분 | 디즈니 감성 시네마틱 14곡 (고음질)',
        meta: '45:29 · Suno 유료 4곡 + 오리지널 10곡 · 하프·첼레스타·그랜드 피아노·플루트·스트링 시네마틱 팝송 14곡 · 76~104 BPM · 가사·번역 자막',
        badge: '동화 OST · FAIRYTALE',
        dur: '45:29',
        kind: 'music',
        thumb: 'track-disney-fairytale-pm-45m.jpg'
      },
      {
        id: 'tnvgYmvt5KU',
        title: '동화 속 아침 카페 — 디즈니 OST 감성 따뜻한 미디엄 팝송 45분',
        full: '☀️ 동화 속 아침 카페 | 디즈니 OST 감성 따뜻한 미디엄 팝송 45분 (14곡 · 고음질)',
        meta: '44:43 · Suno 유료 4곡 + 오리지널 10곡 · 글로켄슈필·그랜드 피아노·하프·첼레스타·스트링 팝송 14곡 · 92~106 BPM · 가사·번역 자막',
        badge: '동화 OST · FAIRYTALE',
        dur: '44:43',
        kind: 'music',
        thumb: 'track-disney-ost-1226-45m.jpg'
      },
      {
        id: 'LTCCCjGaH9s',
        title: '토요일 오전, 햇살과 어쿠스틱 기타·피아노 카페 1시간',
        full: '☕ 토요일 오전, 햇살과 어쿠스틱 기타·피아노 카페 1시간 | 주말 브런치·독서·작업 BGM 19곡 (고음질)',
        meta: '1:01:34 · 어쿠스틱 기타·업라이트 피아노·브러시 드럼·우드 베이스 연주곡 19곡 · 3초 크로스페이드',
        badge: '토요일 오전 · SUNNY CAFE',
        dur: '1:01:34',
        kind: 'music',
        thumb: 'track-saturday-sunny-cafe-1h.jpg'
      },
      {
        id: 'Bfv9y-aC3gM',
        title: '금요일 밤, 따뜻한 LP와 어쿠스틱 재즈·보사노바 카페 1시간',
        full: '☕ 금요일 밤, 따뜻한 LP와 어쿠스틱 재즈·보사노바 카페 1시간 | 퇴근 후·주말·독서 BGM 19곡 (고음질)',
        meta: '1:01:28 · 나일론 기타·플루트·로즈 일렉트릭 피아노·더블베이스·브러시 드럼 어쿠스틱 재즈·보사노바 연주곡 19곡 · 3초 크로스페이드',
        badge: '금요일 밤 · LP JAZZ',
        dur: '1:01:28',
        kind: 'music',
        thumb: 'track-friday-lp-bossa-1h.jpg'
      },
      {
        id: 'sBXi-p_leWY',
        title: '[9분 명작 요약] 빵 한 조각의 죄와 평생의 구원 《레 미제라블》 | 빅토르 위고',
        full: '[9분 명작 요약] 빵 한 조각의 죄와 평생의 구원 《레 미제라블》 | 빅토르 위고 · 용서와 인간애의 서사시',
        meta: '8:59 · 빅토르 위고, 빵 한 조각의 죄와 평생의 구원 · 나레이션과 자막 · 1890년 판 원전 삽화',
        badge: '명작 요약',
        dur: '8:59',
        kind: 'story',
        thumb: 'track-les-miserables-summary.jpg'
      },
      {
        id: 'Fy6pNAzVzRM',
        title: '동화 OST 감성 카페 팝송 — 영화처럼 아름다운 45분',
        full: '✨ 영화처럼 아름다운 동화 OST 감성 카페 팝송 45분 | 아이와 어른이 함께 듣는 14곡 (고음질)',
        meta: '44:51 · Suno 유료 4곡 + 오리지널 10곡 · 그랜드 피아노·하프·첼레스타·스트링 팝송 14곡 · 92~106 BPM · 가사·번역 자막',
        badge: '동화 OST · FAIRYTALE',
        dur: '44:51',
        kind: 'music',
        thumb: 'track-disney-ost-paid4-45m.jpg'
      },
      {
        id: 'nnxwicGt33A',
        title: '동화 속 햇살 카페 — 디즈니 OST 감성 따뜻한 미디엄 팝송 45분',
        full: '☀️ 동화 속 햇살 카페 | 디즈니 OST 감성 따뜻한 미디엄 팝송 45분 (아이들과 함께 듣기 좋은 14곡)',
        meta: '44:05 · 피아노·어쿠스틱 기타·글로켄슈필·따뜻한 스트링 어쿠스틱 팝 14곡 · 92~108 BPM · 3초 크로스페이드',
        badge: '동화 · STORYBOOK',
        dur: '44:05',
        kind: 'music',
        thumb: 'track-disney-cafe-45m.jpg'
      },
      {
        id: 'u_eV67Vua6g',
        title: '겨울밤, 따뜻한 벽난로와 첼로·피아노 카페 1시간',
        full: '🔥 겨울밤, 따뜻한 벽난로와 첼로·피아노 카페 1시간 | 독서·휴식·연말 BGM 19곡 (고음질)',
        meta: '1:01:43 · 첼로·펠트 피아노·업라이트 피아노·나일론 기타·오르골·첼레스타 연주곡 19곡 · 3초 크로스페이드',
        badge: '겨울밤 · CELLO',
        dur: '1:01:43',
        kind: 'music',
        thumb: 'track-xmas-eve-cello-1h.jpg'
      },
      {
        id: 'GpIMGeHALGM',
        title: '[9분 명작 요약] 첫인상이라는 편견 너머의 사랑 《오만과 편견》 | 제인 오스틴',
        full: '[9분 명작 요약] 첫인상이라는 편견 너머의 사랑 《오만과 편견》 | 제인 오스틴 · 오만과 편견, 그리고 서로를 이해하는 법',
        meta: '8:19 · 제인 오스틴, 첫인상이라는 편견 너머의 사랑 · 나레이션과 자막',
        badge: '명작 요약',
        dur: '8:19',
        kind: 'story',
        thumb: 'track-pride-prejudice-summary.jpg'
      },
      {
        id: '2rdSByY_wNM',
        title: '창문 열고 달리는 청량한 드라이브 배경음악 1시간',
        full: '🚗 창문 열고 달리는 청량한 드라이브 배경음악 1시간 | 해안도로·강변·고속도로 드라이브 BGM 19곡 (고음질)',
        meta: '1:01:33 · 클린 일렉트릭 기타·어쿠스틱 기타·신스·일렉트릭 피아노·플룻·그루비 베이스 연주곡 19곡 · 3초 크로스페이드',
        badge: '청량한 드라이브 · DRIVE',
        dur: '1:01:33',
        kind: 'music',
        thumb: 'track-refreshing-drive-1h.jpg'
      },
      {
        id: 'I04-rJ45ZCc',
        title: '수요일 밤, 따뜻한 비브라폰 &amp; 재즈 트리오 카페 1시간',
        full: '수요일 밤, 따뜻한 비브라폰 &amp; 재즈 트리오 카페 1시간 | 라운지·독서·작업 BGM 19곡 (고음질)',
        meta: '1:01:37 · 비브라폰·업라이트 피아노·더블베이스·브러시 드럼·색소폰 재즈 연주곡 19곡 · 3초 크로스페이드',
        badge: '수요일 밤 · JAZZ',
        dur: '1:01:37',
        kind: 'music',
        thumb: 'track-vibraphone-jazz-1h.jpg'
      },
      {
        id: 'O8Znv32DUcY',
        title: '[9분 명작 요약] 스크루지 영감과 세 유령의 밤 《크리스마스 캐럴》',
        full: '[9분 명작 요약] 스크루지 영감과 세 유령의 밤 《크리스마스 캐럴》 | 찰스 디킨스 · 나눔과 삶의 두 번째 기회',
        meta: '9:00 · 디킨스, 세 유령과 나눔의 두 번째 기회 · 나레이션과 자막',
        badge: '명작 요약',
        dur: '9:00',
        kind: 'story',
        thumb: 'track-xmas-carol-summary.jpg'
      },
      {
        id: 'khfWlG_z6zw',
        title: '포근한 겨울밤의 로맨틱 크리스마스 팝 12곡',
        full: '🎄 연말·크리스마스 밤에 듣기 좋은 로맨틱 팝송 12곡 | 따뜻한 미디엄템포 캐럴·연말 플레이리스트 (가사·번역 자막)',
        meta: '40:11 · 어쿠스틱 팝·피아노 팝·재즈 팝·슬로우 R&B 12곡 · 영어·한글 가사 자막 · 3초 크로스페이드',
        badge: 'XMAS · ROMANTIC',
        dur: '40:11',
        kind: 'music',
        thumb: 'track-xmas-romantic-1225.jpg'
      },
      {
        id: 'eW9LL0bhs_E',
        title: '조용한 서재에서 듣는 클래식 기타 &amp; 앰비언트 피아노 1시간',
        full: '📚 조용한 서재에서 듣는 따뜻한 클래식 기타 &amp; 앰비언트 피아노 1시간 | 독서·작업·숙면 BGM 19곡 (고음질)',
        meta: '1:01:18 · 나일론 클래식 기타 핑거피킹·펠트·앰비언트 피아노·첼로 연주곡 19곡 · 3초 크로스페이드',
        badge: '서재 · STUDY',
        dur: '1:01:18',
        kind: 'music',
        thumb: 'track-quiet-study-1h.jpg'
      },
      {
        id: 'NJo4I_8UaPI',
        title: '빌보드 감성 명곡 팝송 30분 | 90~2000년대 레전드 무드',
        full: '🏆 30분 빌보드 감성 명곡 팝송 | 90~2000년대 모던팝·발라드·R&amp;B 레전드 무드 10곡 (가사·번역 자막)',
        meta: '30:53 · 90~2000년대 빌보드 감성 모던팝·파워 발라드·R&B·스무스 재즈 보컬 10곡 · 영어·한글 가사 자막',
        badge: 'BILLBOARD · 30',
        dur: '30:53',
        kind: 'music',
        thumb: 'track-billboard-vibe-pop-30m.jpg'
      },
      {
        id: '85EPvT-QCZc',
        title: '출퇴근길 듣기 좋은 8090 감성 창작 가요 30분',
        full: '📻 출퇴근길 듣기 좋은 8090 감성 창작 가요 30분 | 잔잔한 발라드·어쿠스틱 포크·R&amp;B 10곡 (가사 자막)',
        meta: '30:54 · 8090 감성 발라드·어쿠스틱 포크·부드러운 R&B 10곡 · 한국어 가사 자막',
        badge: 'COMMUTE · 8090',
        dur: '30:54',
        kind: 'music',
        thumb: 'track-commute-8090-30m.jpg'
      },
      {
        id: 'xx4MhSYdZFo',
        title: '정통 카페 팝송 40분 | 90~2000년대 빌보드 감성 팝송',
        full: '☕ 정통 카페 팝송 40분 | 90~2000년대 빌보드 감성 모던팝·발라드·R&amp;B·재즈 14곡 (가사·번역 자막)',
        meta: '43:03 · 90~2000년대 빌보드 감성 모던팝·발라드·R&B·스무스 재즈 보컬 14곡 · 영어·한글 가사 자막',
        badge: 'CAFE · POP',
        dur: '43:03',
        kind: 'music',
        thumb: 'track-classic-cafe-pop-40m.jpg'
      },
      {
        id: 'DhmtMiMidAE',
        title: '화요일 저녁, 눈 내리는 카페 | 어쿠스틱 기타 &amp; 로즈 피아노 1시간',
        full: '☕ 화요일 저녁, 눈 내리는 카페에서 듣는 따뜻한 어쿠스틱 기타 &amp; 로즈 피아노 1시간 연속재생 | 핑거피킹 카페 BGM 19곡',
        meta: '1:01:28 · 어쿠스틱 기타 핑거피킹·로즈(Rhodes) 피아노 카페 연주곡 19곡 · 3초 크로스페이드',
        badge: '어쿠스틱',
        dur: '1:01:28',
        kind: 'music',
        thumb: 'track-tuesday-acoustic.jpg'
      },
      {
        id: 'Ot1MsCrhZDA',
        title: '[9분 명작 요약] 모두가 발밑의 6펜스를 볼 때, 하늘의 달을 본 남자 《달과 6펜스》 | 서머싯 몸',
        full: '[9분 명작 요약] 모두가 발밑의 6펜스를 볼 때, 하늘의 달을 본 남자 《달과 6펜스》 | 서머싯 몸 · 예술과 자유, 그리고 삶의 선택',
        meta: '8:48 · 서머싯 몸, 예술과 자유와 삶의 선택 · 나레이션과 자막',
        badge: '명작 요약',
        dur: '8:48',
        kind: 'story',
        thumb: 'track-moon-sixpence.jpg'
      },
      {
        id: 'dTTRhCzycWM',
        title: '길거리에 울려퍼지는 신나는 크리스마스 캐럴 9곡',
        full: '🎄 길거리에 울려퍼지는 신나는 크리스마스 캐롤 9곡 연속재생 | 90s 팝 디바·걸그룹·브라스·디스코 (가사·번역 자막)',
        meta: '29:21 · 90s 팝 디바·걸그룹·브라스·디스코·팝펑크 캐럴 9곡 · 영어·한글 가사 자막',
        badge: '크리스마스',
        dur: '29:21',
        kind: 'music',
        thumb: 'track-street-carol-2026.jpg'
      },
      {
        id: '9iiejTN3Gqo',
        title: '겨울 카페 음악 40분 | 따뜻한 보사노바·재즈',
        full: '☕ 겨울 카페 음악 40분 | 따뜻한 보사노바·어쿠스틱 재즈 연주곡 14곡 | 창가 카페 BGM',
        meta: '41:52 · 보사노바·어쿠스틱 재즈 트리오·재즈 기타·피아노 & Rhodes 카페 연주곡 14곡',
        badge: 'CAFE · JAZZ',
        dur: '41:52',
        kind: 'music',
        thumb: 'track-winter-cafe-40m.jpg'
      },
      {
        id: 'HeIDp95ou6o',
        title: '[9분 명작 요약] 부두 끝 녹색 불빛을 좇은 남자 《위대한 개츠비》 | F. 스콧 피츠제럴드',
        full: '[9분 명작 요약] 부두 끝 녹색 불빛을 좇은 남자 《위대한 개츠비》 | F. 스콧 피츠제럴드 · 아메리칸 드림의 환상과 허무',
        meta: '8:23 · 피츠제럴드, 사랑과 환상의 비극 · 나레이션과 자막',
        badge: '명작 요약',
        dur: '8:23',
        kind: 'story',
        thumb: 'track-gatsby-summary.jpg'
      },
      {
        id: 'JfRYhOTu0UE',
        title: '이방인 | 태양 때문에 사람을 죽였다는 남자의 이야기',
        full: '이방인 | 태양 때문에 사람을 죽였다는 남자의 이야기, 카뮈 소설 8분 요약',
        meta: '7:59 · 카뮈, 부조리와 진실 · 8분 문학 요약',
        badge: '명작 요약',
        dur: '7:59',
        kind: 'story',
        thumb: 'track-etranger-summary.jpg'
      },
      {
        id: '1K5O1dN59ys',
        title: '노인과 바다 | 거대한 청새치와 싸운 노인의 이야기',
        full: '노인과 바다 | 거대한 청새치와 싸운 노인의 이야기, 헤밍웨이 소설 7분 요약',
        meta: '7:17 · 헤밍웨이, 청새치와의 사투 · 7분 문학 요약',
        badge: '명작 요약',
        dur: '7:17',
        kind: 'story',
        thumb: 'track-oldman-summary.jpg'
      },
      {
        id: '-90jgUjtvPQ',
        title: '죄와 벌 | 살인 후 무너진 청년의 이야기',
        full: '죄와 벌 | 살인 후 무너진 청년의 이야기, 도스토옙스키 소설 8분 요약',
        meta: '8:13 · 도스토옙스키, 양심의 심판 · 8분 문학 요약',
        badge: '명작 요약',
        dur: '8:13',
        kind: 'story',
        thumb: 'track-crime-punishment-summary.jpg'
      },
      {
        id: 'Jlv2W9oIDyI',
        title: '변신 | 어느 날 벌레가 된 남자의 이야기',
        full: '변신 | 어느 날 벌레가 된 남자의 이야기, 카프카 소설 8분 요약',
        meta: '7:50 · 카프카, 가족과 쓸모의 비극 · 8분 문학 요약',
        badge: '명작 요약',
        dur: '7:50',
        kind: 'story',
        thumb: 'track-metamorphosis-summary.jpg'
      },
      {
        id: 'oe_MVuN5zgQ',
        title: '[문학 요약] 데미안, 새는 알을 깨고 나온다',
        full: '[문학 요약] 데미안, 새는 알을 깨고 나온다 | 헤르만 헤세 7분 요약',
        meta: '7:29 · 헤르만 헤세, 내 안의 나를 만나는 시간 · 7분 문학 요약',
        badge: '명작 요약',
        dur: '7:29',
        kind: 'story',
        thumb: 'track-demian-summary.jpg'
      },
      {
        id: '8hBhTAmohWw',
        title: '크리스마스 선물 | 머리카락과 시계를 맞바꾼 부부의 이야기',
        full: '크리스마스 선물 | 머리카락과 시계를 맞바꾼 부부의 이야기, 오 헨리 소설 8분 요약',
        meta: '8:46 · 오 헨리, 머리카락과 시계를 맞바꾼 부부 · 8분 문학 요약',
        badge: '명작 요약',
        dur: '8:46',
        kind: 'story',
        thumb: 'track-christmas-gift-summary.jpg'
      },
      {
        id: '8rg5sAdkBHM',
        title: '90~2000년 그 시절로 돌아가는 감성 BGM 40분',
        full: '📻 90~2000년 그 시절로 돌아가고 싶은 감성 BGM 40분 | 겨울 드라마 OST·미니홈피·골목길 추억 연주곡 14곡',
        meta: '42:56 · 겨울 드라마 OST·미니홈피·골목길·밤 버스 추억 연주곡 14곡 · 카세트 감성',
        badge: '90s·00s',
        dur: '42:56',
        kind: 'music',
        thumb: 'track-nostalgia-90s00s.jpg'
      },
      {
        id: '3H8pGFJm-d0',
        title: '[9분 명작 요약] 가장 중요한 것은 눈에 보이지 않아 《어린 왕자》 | 생텍쥐페리',
        full: '[9분 명작 요약] 가장 중요한 것은 눈에 보이지 않아 《어린 왕자》 | 생텍쥐페리 · 장미와 사막여우, 그리고 어른이 된 우리에게',
        meta: '8:27 · 생텍쥐페리, 장미와 사막여우 · 나레이션과 자막',
        badge: '명작 요약',
        dur: '8:27',
        kind: 'story',
        thumb: 'track-little-prince-summary.jpg'
      },
      {
        id: 'cFxFxTxJLvg',
        title: '겨울 밤, 조용한 카페에서 듣는 따뜻한 로파이 재즈 &amp; 어쿠스틱 피아노 1시간',
        full: '🌙 겨울 밤, 조용한 카페에서 듣는 따뜻한 로파이 재즈 & 어쿠스틱 피아노 1시간 연속재생 | 눈 내리는 창가 카페 BGM 19곡',
        meta: '1:01:47 · 겨울 밤 카페 로파이 재즈·어쿠스틱 피아노 19곡 · 3초 크로스페이드',
        badge: '로파이',
        dur: '1:01:47',
        kind: 'music',
        thumb: 'track-winter-lofi-1h.jpg'
      },
      {
        id: 't-a-Y8mxE7E',
        title: '[9분 명작 요약] 빅 브라더가 당신을 지켜보고 있다 《1984》 | 조지 오웰',
        full: '[9분 명작 요약] 빅 브라더가 당신을 지켜보고 있다 《1984》 | 조지 오웰 · 전체주의와 진실, 인간성의 기록',
        meta: '8:53 · 조지 오웰, 전체주의와 진실 · 나레이션과 자막',
        badge: '명작 요약',
        dur: '8:53',
        kind: 'story',
        thumb: 'track-1984-summary.jpg'
      },
      {
        id: 'vy8flFYUPXc',
        title: '카페에서 듣는 60~80년대 올드 팝송 1시간',
        full: '☕ 카페에서 듣는 60~80년대 올드 팝송 1시간 연속재생 | 포크팝·보사노바·소프트 록·시티 팝 보컬 20곡 (가사·번역 자막)',
        meta: '1:04:11 · 1960s~1980s 어쿠스틱 포크팝·보사노바·소프트 록·시티 팝 보컬 20곡 · 영어·한글 가사 자막',
        badge: '올드팝',
        dur: '1:04:11',
        kind: 'music',
        thumb: 'track-cafe-oldpop.jpg'
      },
      {
        id: 'fHAgPFZqUZs',
        title: '크리스마스 팝캐롤 1시간 연속재생',
        full: '🎄 크리스마스 팝캐롤 1시간 연속재생 | 시대별 보컬 캐럴 20곡 (스윙·두왑·디스코·팝 디바·모던 팝)',
        meta: '1:04:04 · 1930s 스윙~2020s 모던 팝 보컬 캐럴 20곡 · 영어·한글 가사 자막',
        badge: '크리스마스',
        dur: '1:04:04',
        kind: 'music',
        thumb: 'track-christmas-pop-carol.jpg'
      },
      {
        id: '-TAMQJ6N-gs',
        title: '그때의 우리에게',
        full: '그때의 우리에게 - 90년대 감성 발라드 | 지나간 사랑이 그리운 날 듣는 노래',
        meta: '4:08 · 오리지널 90s 발라드, 가사 자막',
        badge: '발라드',
        dur: '4:08',
        kind: 'music',
        thumb: 'track-to-us-back-then.jpg'
      },
      {
        id: '8qHfBi5tZsM',
        title: '크리스마스 이브, 설레는 사랑의 캐롤',
        full: '크리스마스 이브, 설레는 사랑의 캐롤 | 90s 팝 디바 크리스마스 명곡',
        meta: '3:30 · Under the Mistletoe Tonight · 90s 팝 디바 캐럴',
        badge: '크리스마스',
        dur: '3:30',
        kind: 'music',
        thumb: 'track-mistletoe-tonight.jpg'
      },
      {
        id: 'LanGyY2ek6E',
        title: '새벽 운전 40분 시티팝 &amp; 감성 가요',
        full: '새벽 운전 40분 | 몽환 시티팝 & 감성 가요 14곡 (새벽 강변북로 드라이브 플레이리스트)',
        meta: '43:04 · 새벽 강변북로 시티팝·감성 가요 14곡',
        badge: '시티팝',
        dur: '43:04',
        kind: 'music',
        thumb: 'track-dawn-drive-citypop.jpg'
      },
      {
        id: 'vIO6TUWEH2E',
        title: '크리스마스 카페 밝은 BGM 1시간',
        full: '🎄 크리스마스 카페 BGM 1시간 | 포근한 어쿠스틱 재즈·캐럴 감성 연주곡 21곡 (보컬 없는 밝은 BGM)',
        meta: '1:01:04 · 크리스마스 카페 연주곡 21곡 · 어쿠스틱 재즈·보사노바·왈츠',
        badge: '크리스마스',
        dur: '1:01:04',
        kind: 'music',
        thumb: 'track-xmas-cafe-bgm.jpg'
      },
      {
        id: 'OtRy0rZmQhc',
        title: '2000년대 감성 카페 팝송 1시간',
        full: '2000년대 감성 카페 팝송 1시간 | 어쿠스틱 팝·소프트 R&B·인디 포크 21곡 (2000s Cafe Pop)',
        meta: '1:01:09 · 2000s 카페 팝 21곡 · 어쿠스틱·소프트 R&B·인디 포크',
        badge: '카페팝',
        dur: '1:01:09',
        kind: 'music',
        thumb: 'track-cafe-pop-2000s.jpg'
      },
      {
        id: 'a_ySzdtmMsY',
        title: '90년대 감성 카페 팝송 1시간',
        full: '90년대 감성 카페 팝송 1시간 | 따뜻한 어쿠스틱·포크·R&B 발라드 18곡 (90s Cafe Pop)',
        meta: '1:03:11 · 90s 카페 팝 18곡 · 어쿠스틱·포크·R&B 발라드',
        badge: '카페팝',
        dur: '1:03:11',
        kind: 'music',
        thumb: 'track-cafe-pop-90s.jpg'
      },
      {
        id: '_dHad4EF4no',
        title: '비 오는 밤 수면음악',
        full: '[10분 수면음악] 비 오는 밤 잠 잘 오는 음악 · 빗소리와 잔잔한 피아노',
        meta: '10:20 · 빗소리 · 잔잔한 피아노, 수면·휴식',
        badge: '수면',
        dur: '10:20',
        kind: 'music',
        thumb: 'track-rain-sleep.jpg'
      },
      {
        id: '9g1esL7Et7U',
        title: '나홀로 탱고',
        full: '[탱고] 나홀로 탱고 | 혼자 추는 밤의 탱고 · 강동구 밤거리 오리지널 창작곡 (가사 자막)',
        meta: '3:02 · 오리지널 창작 탱고, 가사 자막',
        badge: '탱고',
        dur: '3:02',
        kind: 'music',
        thumb: 'track-tango-alone.jpg'
      },
      {
        id: '3uhXSO6AH5s',
        title: '그래도, 오늘',
        full: '[90년대 감성 AI 발라드] 그래도, 오늘 | 지친 밤에 듣는 위로의 노래',
        meta: '3:00 · 오리지널 90s 발라드, 가사 자막',
        badge: '감성',
        dur: '3:00',
        kind: 'music',
        thumb: 'track-comfort-today.jpg'
      },
      {
        id: 'J_dRp-Vk1bQ',
        title: '오늘도 살아낸 너에게',
        full: '오늘도 살아낸 너에게 | 90년대 감성 발라드',
        meta: '2:44 · 오리지널 90s 발라드, 가사 자막',
        badge: '위로',
        dur: '2:44',
        kind: 'music',
        thumb: 'track-today-survived.jpg'
      },
      {
        id: 'ghZ5DztqwkA',
        title: 'SUMMER FEVER (한여름의 우리)',
        full: 'SUMMER FEVER (한여름의 우리) | Oh La La La, Summer!',
        meta: '3:00 · 90s 유로댄스 · 여름 댄스곡, 가사 자막',
        badge: '여름',
        dur: '3:00',
        kind: 'music',
        thumb: 'track-summer-fever.jpg'
      },
      {
        id: 'K26CwYrWt-U',
        title: '어두운 벚꽃, 새벽 두 시',
        full: '[새벽 감성 AI 음악] 어두운 벚꽃, 새벽 두 시',
        meta: '3:02 · 오리지널 R&B 발라드, 가사 자막',
        badge: '새벽',
        dur: '3:02',
        kind: 'music',
        thumb: 'track-cherry-dawn.jpg'
      },
      {
        id: 'Dg6Z_F0O30Q',
        title: '그 시절 8090 감성 플레이리스트',
        full: '[20분] 그 시절 8090 감성 플레이리스트',
        meta: '20분 · 아날로그 발라드 · 시티팝 · 포크',
        badge: '8090',
        dur: '20:00',
        kind: 'music',
        thumb: 'thumb-8090.jpg'
      },
      {
        id: 'YMbRnxFROCs',
        title: '신나는 연말 크리스마스 캐롤',
        full: '[1시간] 신나는 연말 크리스마스 캐롤 플레이리스트',
        meta: '1시간 · 홀리데이 재즈 · 스윙 · 어쿠스틱 팝',
        badge: '연말',
        dur: '1:00:00',
        kind: 'music',
        thumb: 'thumb-carol.jpg'
      },
      {
        id: '18ittdrZV9Y',
        title: '2000년대 감성 겨울 발라드',
        full: '[30분] 2000년대 감성 겨울 발라드 플레이리스트',
        meta: '30분 · 눈 내리는 밤의 한국어 발라드 4곡',
        badge: '발라드',
        dur: '30:00',
        kind: 'music',
        thumb: 'thumb-ballad.jpg'
      },
      {
        id: 'CyV5AP79DRY',
        title: '겨울 카페 재즈 &amp; 로파이',
        full: '[2시간] 겨울 카페 재즈 &amp; 로파이',
        meta: '2시간 · 눈 오는 날의 카페 피아노',
        badge: '카페',
        dur: '2:00:00',
        kind: 'music',
        thumb: 'thumb-cafe.jpg'
      },
      {
        id: '9Toke4Q9UGw',
        title: '겨울 밤, 통기타 선율에 담긴 온기',
        full: '[7080 감성 AI 음악] 겨울 밤, 통기타 선율에 담긴 온기 (가사 자막판)',
        meta: '3:02 · 통기타 · 하모니카, 가사 자막판',
        badge: '7080',
        dur: '3:02',
        kind: 'music',
        thumb: 'thumb-f7080.jpg'
      },
      {
        id: 'KyDArak6uFs',
        title: '데미안',
        full: '[3분 명작 요약] 데미안',
        meta: '2:51 · 헤르만 헤세, 나레이션과 자막',
        badge: '명작 요약',
        dur: '2:51',
        kind: 'story',
        thumb: 'thumb-demian.jpg'
      },
      {
        id: 'lRgNaWEnJkc',
        title: '어린 왕자',
        full: '[3분 명작 요약] 어린 왕자',
        meta: '2:27 · 생텍쥐페리, 나레이션과 자막',
        badge: '명작 요약',
        dur: '2:27',
        kind: 'story',
        thumb: 'thumb-littleprince.jpg'
      }
    ];

    var IMG = 'assets/img/';
    var UI = {
      player: $('#player'),
      poster: $('#player-poster'),
      posterImg: $('#poster-img'),
      posterPlay: $('#poster-play'),
      notice: $('#player-notice'),
      nowState: $('#now-state'),
      nowTitle: $('#now-title'),
      nowMeta: $('#now-meta'),
      vinylImg: $('#vinyl-img'),
      seek: $('#seek'),
      current: $('#time-current'),
      total: $('#time-total'),
      play: $('#play'),
      prev: $('#prev'),
      next: $('#next'),
      volume: $('#volume'),
      ytLink: $('#yt-link')
    };

    var currentIndex = 0;
    var yt = null;
    var apiRequested = false;
    var playerReady = false;
    var pendingPlay = false;
    var startIntent = false;
    var playing = false;
    var ticker = null;
    var seeking = false;
    var fallbackTimer = null;
    var VOLUME_KEY = 'sidongworld.volume';

    /* 재생 목록 그리기 */
    function renderTracks() {
      var html = '';
      tracks.forEach(function (t, i) {
        html += '<li class="track" data-index="' + i + '">' +
          '<button class="track__btn" type="button" data-index="' + i + '" aria-label="' +
            t.title.replace(/&amp;/g, '&') + ' 듣기">' +
            '<span class="track__num">' + pad2(i + 1) + '</span>' +
            '<img class="track__thumb" src="' + IMG + t.thumb + '" alt="" width="92" height="52" loading="lazy" decoding="async">' +
            '<span class="track__text">' +
              '<span class="track__title">' +
                (t.kind === 'story' ? '<span class="track__kind">명작 요약</span>' : '') +
                t.title +
              '</span>' +
              '<span class="track__meta">' + t.meta + '</span>' +
            '</span>' +
            '<span class="track__dur">' + t.dur + '</span>' +
            '<span class="track__eq" aria-hidden="true"><i></i><i></i><i></i></span>' +
          '</button>' +
        '</li>';
      });
      tracksEl.innerHTML = html;

      $$('.track__btn', tracksEl).forEach(function (btn) {
        btn.addEventListener('click', function () {
          var i = parseInt(btn.getAttribute('data-index'), 10);
          if (i === currentIndex) {
            togglePlay();
          } else {
            selectTrack(i, true);
          }
        });
      });
    }

    /* 지금 재생 중 표시 */
    function paintNow() {
      var t = tracks[currentIndex];
      if (UI.nowTitle) UI.nowTitle.innerHTML = t.title;
      if (UI.nowMeta) UI.nowMeta.textContent = t.meta;
      if (UI.vinylImg) UI.vinylImg.src = IMG + t.thumb;
      if (UI.posterImg) UI.posterImg.src = IMG + t.thumb;
      if (UI.total) UI.total.textContent = t.dur;
      if (UI.ytLink) UI.ytLink.href = 'https://youtu.be/' + t.id;
      if (UI.posterPlay) UI.posterPlay.setAttribute('aria-label', t.title.replace(/&amp;/g, '&') + ' 재생');

      $$('.track', tracksEl).forEach(function (li) {
        var on = parseInt(li.getAttribute('data-index'), 10) === currentIndex;
        li.classList.toggle('is-active', on);
        var btn = $('.track__btn', li);
        if (btn) {
          var label = tracks[parseInt(li.getAttribute('data-index'), 10)].title.replace(/&amp;/g, '&');
          btn.setAttribute('aria-label', label + (on && playing ? ' 일시정지' : ' 듣기'));
        }
      });
      if (UI.current) UI.current.textContent = '0:00';
      if (UI.seek) {
        UI.seek.value = 0;
        fillRange(UI.seek);
      }
    }

    function setPlayUI(state) {
      playing = state;
      if (tracksEl) tracksEl.classList.toggle('is-playing', state);
      if (!UI.player) return;
      UI.player.classList.toggle('is-playing', state);
      if (UI.play) {
        UI.play.setAttribute('aria-pressed', state ? 'true' : 'false');
        UI.play.setAttribute('aria-label', state ? '일시정지' : '재생');
      }
      if (UI.nowState) {
        UI.nowState.textContent = state ? 'ON AIR' : (UI.player.classList.contains('is-started') ? 'PAUSED' : 'READY');
      }
      paintActiveLabels();
    }

    function paintActiveLabels() {
      var t = tracks[currentIndex];
      $$('.track', tracksEl).forEach(function (li) {
        if (!li.classList.contains('is-active')) return;
        var btn = $('.track__btn', li);
        if (btn) btn.setAttribute('aria-label', t.title.replace(/&amp;/g, '&') + (playing ? ' 일시정지' : ' 듣기'));
      });
    }

    function fillRange(el) {
      if (!el) return;
      var max = parseFloat(el.max) || 100;
      var val = parseFloat(el.value) || 0;
      var pct = max > 0 ? (val / max) * 100 : 0;
      el.style.setProperty('--p', pct.toFixed(2) + '%');
    }

    function markStarted() {
      startIntent = true;
      if (UI.player && playerReady) UI.player.classList.add('is-started');
      if (UI.nowState && !playing) UI.nowState.textContent = playerReady ? 'LOADING' : 'READY';
    }

    function showNotice(html) {
      if (!UI.notice) return;
      UI.notice.innerHTML = html;
      UI.notice.hidden = false;
    }
    function hideNotice() {
      if (!UI.notice) return;
      UI.notice.hidden = true;
      UI.notice.innerHTML = '';
    }
    function ytLinkHtml() {
      return ' <a href="https://youtu.be/' + tracks[currentIndex].id + '" target="_blank" rel="noopener">유튜브에서 열기 ↗</a>';
    }

    /* 유튜브 IFrame API */
    function ensureApi() {
      if (apiRequested || typeof window === 'undefined') return;
      apiRequested = true;
      var tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      tag.async = true;
      tag.onerror = function () {
        showNotice('유튜브 플레이어를 불러오지 못했어요. 잠시 뒤 다시 시도하거나' + ytLinkHtml());
      };
      document.head.appendChild(tag);
    }

    window.onYouTubeIframeAPIReady = function () {
      if (!window.YT || !window.YT.Player) return;
      yt = new window.YT.Player('yt-player', {
        videoId: tracks[currentIndex].id,
        playerVars: {
          autoplay: 0,
          controls: 1,
          rel: 0,
          modestbranding: 1,
          playsinline: 1,
          fs: 1,
          iv_load_policy: 3
        },
        events: {
          onReady: function () {
            playerReady = true;
            var saved = parseInt(readStore(VOLUME_KEY), 10);
            var vol = isNaN(saved) ? 70 : Math.max(0, Math.min(100, saved));
            if (yt && yt.setVolume) yt.setVolume(vol);
            if (UI.volume) {
              UI.volume.value = vol;
              fillRange(UI.volume);
            }
            if (startIntent && UI.player) UI.player.classList.add('is-started');
            if (pendingPlay) {
              pendingPlay = false;
              startPlayback();
            }
          },
          onStateChange: function (e) {
            var s = e.data;
            if (s === 1) {
              hideNotice();
              markStarted();
              setPlayUI(true);
              startTicker();
              updateTime();
            } else if (s === 2) {
              setPlayUI(false);
              stopTicker();
              updateTime();
            } else if (s === 0) {
              goNext();
            } else if (s === 3) {
              if (!playing && UI.nowState) UI.nowState.textContent = 'BUFFERING';
            }
          },
          onError: function () {
            stopTicker();
            setPlayUI(false);
            showNotice('이 영상은 사이트에서 바로 재생되지 않아요.' + ytLinkHtml());
          }
        }
      });
    };

    function startPlayback() {
      if (!playerReady || !yt || !yt.playVideo) {
        pendingPlay = true;
        ensureApi();
        window.clearTimeout(fallbackTimer);
        fallbackTimer = window.setTimeout(function () {
          if (!playerReady) {
            showNotice('유튜브 플레이어를 불러오는 데 시간이 걸리고 있어요.' + ytLinkHtml());
          }
        }, 9000);
        return;
      }
      try { yt.playVideo(); } catch (e) { /* 플레이어 준비 전 */ }
      armFallback();
    }

    function armFallback() {
      window.clearTimeout(fallbackTimer);
      fallbackTimer = window.setTimeout(function () {
        if (!playing) {
          showNotice('재생이 바로 시작되지 않으면 영상 화면의 재생 버튼을 한 번 눌러 주세요.' + ytLinkHtml());
        }
      }, 5000);
    }

    function togglePlay() {
      if (!playerReady) {
        markStarted();
        startPlayback();
        return;
      }
      if (playing) {
        try { yt.pauseVideo(); } catch (e) {}
        setPlayUI(false);
        stopTicker();
      } else {
        startPlayback();
      }
    }

    function selectTrack(i, autoplay) {
      currentIndex = (i + tracks.length) % tracks.length;
      var t = tracks[currentIndex];
      hideNotice();
      paintNow();
      if (autoplay) markStarted();
      if (playerReady && yt) {
        try {
          if (autoplay) {
            yt.loadVideoById(t.id);
            armFallback();
          } else {
            yt.cueVideoById(t.id);
          }
        } catch (e) {}
      } else if (autoplay) {
        pendingPlay = true;
        ensureApi();
      }
      if (autoplay) startTicker();
      setPlayUI(playing);
    }

    function goNext() {
      selectTrack(currentIndex + 1, true);
    }
    function goPrev() {
      selectTrack(currentIndex - 1, true);
    }

    /* 진행 시간 */
    function startTicker() {
      stopTicker();
      ticker = window.setInterval(updateTime, 500);
    }
    function stopTicker() {
      if (ticker !== null) {
        window.clearInterval(ticker);
        ticker = null;
      }
    }

    function updateTime() {
      if (!playerReady || !yt || !yt.getDuration) return;
      var d = 0, c = 0;
      try {
        d = yt.getDuration() || 0;
        c = yt.getCurrentTime() || 0;
      } catch (e) { return; }
      if (d > 0 && UI.total) UI.total.textContent = formatTime(d);
      if (seeking) return;
      if (UI.current) UI.current.textContent = formatTime(c);
      if (UI.seek && d > 0) {
        var v = Math.round((c / d) * 1000);
        UI.seek.value = Math.max(0, Math.min(1000, v));
        UI.seek.setAttribute('aria-valuetext', formatTime(c));
        fillRange(UI.seek);
      }
    }

    /* 이벤트 연결 */
    if (UI.play) {
      UI.play.addEventListener('click', function () {
        if (!playing) markStarted();
        togglePlay();
      });
    }
    if (UI.posterPlay) {
      UI.posterPlay.addEventListener('click', function () {
        markStarted();
        startPlayback();
      });
    }
    if (UI.poster) {
      UI.poster.addEventListener('click', function (e) {
        if (e.target === UI.poster) {
          markStarted();
          startPlayback();
        }
      });
    }
    if (UI.prev) UI.prev.addEventListener('click', goPrev);
    if (UI.next) UI.next.addEventListener('click', goNext);

    if (UI.seek) {
      UI.seek.addEventListener('input', function () {
        seeking = true;
        var d = 0;
        try { d = (playerReady && yt.getDuration) ? yt.getDuration() : 0; } catch (e) {}
        var c = d * (parseFloat(UI.seek.value) / 1000);
        if (UI.current) UI.current.textContent = formatTime(c);
        fillRange(UI.seek);
      });
      UI.seek.addEventListener('change', function () {
        var d = 0;
        try { d = (playerReady && yt.getDuration) ? yt.getDuration() : 0; } catch (e) {}
        if (d > 0) {
          try { yt.seekTo(d * (parseFloat(UI.seek.value) / 1000), true); } catch (e) {}
        }
        seeking = false;
        updateTime();
      });
      UI.seek.addEventListener('pointerup', function () {
        window.setTimeout(function () { seeking = false; }, 400);
      });
    }

    if (UI.volume) {
      var savedVol = parseInt(readStore(VOLUME_KEY), 10);
      var vol = isNaN(savedVol) ? 70 : Math.max(0, Math.min(100, savedVol));
      UI.volume.value = vol;
      fillRange(UI.volume);
      UI.volume.addEventListener('input', function () {
        var v = parseFloat(UI.volume.value);
        fillRange(UI.volume);
        if (playerReady && yt && yt.setVolume) {
          try { yt.setVolume(v); } catch (e) {}
        }
        writeStore(VOLUME_KEY, String(v));
      });
    }

    /* 필터 */
    $$('.chip').forEach(function (chip) {
      chip.addEventListener('click', function () {
        var filter = chip.getAttribute('data-filter');
        $$('.chip').forEach(function (c) {
          var on = c === chip;
          c.classList.toggle('is-active', on);
          c.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        $$('.track', tracksEl).forEach(function (li) {
          var i = parseInt(li.getAttribute('data-index'), 10);
          var show = filter === 'all' || tracks[i].kind === filter;
          li.hidden = !show;
        });
      });
    });

    /* 첫 화면 준비 */
    renderTracks();
    paintNow();
    setPlayUI(false);
    fillRange(UI.seek);
    fillRange(UI.volume);

    /* 히어로의 '라디오 켜기' 버튼과 연결 */
    window.sidongRadioPlay = function () {
      markStarted();
      startPlayback();
    };

    /* 유튜브 API는 미리 불러 두어 첫 클릭에서 바로 재생되게 합니다. */
    var idle = window.requestIdleCallback || function (fn) { return window.setTimeout(fn, 1400); };
    idle(function () { ensureApi(); });

    /* 접근성: 스페이스로 재생/정지 (플레이어 안에서만) */
    if (UI.player) {
      UI.player.addEventListener('keydown', function (e) {
        if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
        if (e.code === 'Space' && e.target.tagName !== 'BUTTON' && e.target.tagName !== 'A') {
          e.preventDefault();
          togglePlay();
        }
      });
    }
  })();

  /* ── 방명록 ─────────────────────────────────────────── */
  (function guestbook() {
    var form = $('#gb-form');
    if (!form) return;

    var listEl = $('#gb-list');
    var totalEl = $('#gb-total');
    var emptyEl = $('#gb-empty');
    var errorEl = $('#gb-error');
    var nameEl = $('#gb-name');
    var textEl = $('#gb-text');
    var countEl = $('#gb-count');
    var moodsEl = $('#gb-moods');

    var KEY = 'sidongworld.guestbook.v1';
    var MINE_KEY = 'sidongworld.guestbook.mine.v1';
    var NICK_KEY = 'sidongworld.nickname';
    var MAX = 80;

    /* 주인장의 첫 인사 — 방문자가 남긴 글이 아니므로 지울 수 없습니다. */
    var seeds = [
      {
        id: 'seed-2',
        name: '시동이',
        mood: '🎧',
        text: '오늘 저녁엔 8090 플레이리스트 어떠세요? LP 한 장 올려 두었어요.',
        ts: Date.parse('2026-12-15T08:40:00+09:00'),
        host: true
      },
      {
        id: 'seed-1',
        name: '시동이',
        mood: '💜',
        text: '불 끄지 않는 작은 라디오 방이에요. 자주 들러 주세요.',
        ts: Date.parse('2026-12-14T21:30:00+09:00'),
        host: true
      }
    ];

    var selectedMood = '😊';
    var memFallback = null;

    function loadEntries() {
      if (memFallback) return memFallback;
      var arr = readJSON(KEY, []);
      if (!Array.isArray(arr)) return [];
      return arr.filter(function (e) {
        return e && typeof e.text === 'string' && typeof e.name === 'string';
      }).slice(0, 200);
    }
    function saveEntries(arr) {
      if (!writeStore(KEY, JSON.stringify(arr))) {
        memFallback = arr;
        toast('브라우저 저장 공간을 쓸 수 없어 이번 방문에만 보여요.');
      }
    }
    function loadMine() {
      var arr = readJSON(MINE_KEY, []);
      return Array.isArray(arr) ? arr : [];
    }
    function saveMine(arr) {
      writeStore(MINE_KEY, JSON.stringify(arr));
    }

    function timeLabel(ts) {
      var now = Date.now();
      var diff = Math.max(0, now - ts);
      var min = Math.floor(diff / 60000);
      if (min < 1) return '방금 전';
      if (min < 60) return min + '분 전';
      var hr = Math.floor(min / 60);
      if (hr < 24) return hr + '시간 전';
      var d = new Date(ts);
      var sameYear = d.getFullYear() === new Date().getFullYear();
      return (sameYear ? (d.getMonth() + 1) + '월 ' + d.getDate() + '일'
                       : d.getFullYear() + '.' + pad2(d.getMonth() + 1) + '.' + pad2(d.getDate()));
    }

    function buildItem(entry, mine) {
      var li = document.createElement('li');
      li.className = 'gb__item';

      var mood = document.createElement('span');
      mood.className = 'gb__mood';
      mood.setAttribute('aria-hidden', 'true');
      mood.textContent = entry.mood || '💜';

      var body = document.createElement('div');
      body.className = 'gb__body';

      var top = document.createElement('div');
      top.className = 'gb__top';

      var name = document.createElement('span');
      name.className = 'gb__name';
      name.textContent = entry.name;
      top.appendChild(name);

      if (entry.host) {
        var host = document.createElement('span');
        host.className = 'gb__host';
        host.textContent = '주인장';
        top.appendChild(host);
      }

      var time = document.createElement('span');
      time.className = 'gb__time';
      time.textContent = timeLabel(entry.ts);
      top.appendChild(time);

      var text = document.createElement('p');
      text.className = 'gb__text';
      text.textContent = entry.text;

      body.appendChild(top);
      body.appendChild(text);

      if (mine) {
        var del = document.createElement('button');
        del.type = 'button';
        del.className = 'gb__del';
        del.textContent = '내 글 삭제';
        del.addEventListener('click', function () {
          if (!window.confirm('이 한마디를 지울까요?')) return;
          var rest = loadEntries().filter(function (e) { return e.id !== entry.id; });
          saveEntries(rest);
          saveMine(loadMine().filter(function (id) { return id !== entry.id; }));
          render();
          toast('한마디를 지웠어요');
        });
        body.appendChild(del);
      }

      li.appendChild(mood);
      li.appendChild(body);
      return li;
    }

    function render() {
      if (!listEl) return;
      var entries = loadEntries();
      var mine = loadMine();
      var all = entries.concat(seeds);
      all.sort(function (a, b) { return (b.ts || 0) - (a.ts || 0); });

      listEl.innerHTML = '';
      all.forEach(function (entry) {
        listEl.appendChild(buildItem(entry, mine.indexOf(entry.id) !== -1));
      });

      if (totalEl) totalEl.textContent = String(all.length);
      if (emptyEl) emptyEl.hidden = all.length > 0;
    }

    /* 기분 이모지 */
    if (moodsEl) {
      var moodBtns = $$('.mood', moodsEl);
      moodBtns.forEach(function (btn, idx) {
        btn.addEventListener('click', function () {
          selectedMood = btn.getAttribute('data-mood') || '💜';
          moodBtns.forEach(function (b) {
            b.setAttribute('aria-checked', b === btn ? 'true' : 'false');
          });
        });
        btn.addEventListener('keydown', function (e) {
          var next = null;
          if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = moodBtns[(idx + 1) % moodBtns.length];
          if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = moodBtns[(idx - 1 + moodBtns.length) % moodBtns.length];
          if (next) {
            e.preventDefault();
            next.focus();
            next.click();
          }
        });
      });
    }

    if (textEl && countEl) {
      textEl.addEventListener('input', function () {
        if (textEl.value.length > MAX) textEl.value = textEl.value.slice(0, MAX);
        countEl.textContent = String(textEl.value.length);
      });
    }

    var savedNick = readStore(NICK_KEY);
    if (savedNick && nameEl) nameEl.value = savedNick;

    function showError(msg) {
      if (!errorEl) return;
      if (!msg) {
        errorEl.hidden = true;
        errorEl.textContent = '';
        return;
      }
      errorEl.textContent = msg;
      errorEl.hidden = false;
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      showError('');

      var name = (nameEl ? nameEl.value : '').trim();
      var text = (textEl ? textEl.value : '').trim();

      if (!name) {
        showError('닉네임을 적어 주세요.');
        if (nameEl) nameEl.focus();
        return;
      }
      if (!text) {
        showError('한마디를 적어 주세요.');
        if (textEl) textEl.focus();
        return;
      }
      if (text.length > MAX) text = text.slice(0, MAX);

      var entry = {
        id: 'g' + Date.now() + Math.floor(Math.random() * 1000),
        name: name.slice(0, 12),
        mood: selectedMood,
        text: text,
        ts: Date.now(),
        host: false
      };

      var entries = loadEntries();
      entries.unshift(entry);
      saveEntries(entries.slice(0, 200));
      saveMine(loadMine().concat([entry.id]));
      writeStore(NICK_KEY, entry.name);

      if (textEl) {
        textEl.value = '';
        if (countEl) countEl.textContent = '0';
      }
      render();
      toast('방명록에 한마디 남겼어요 ' + entry.mood);

      if (listEl && listEl.firstElementChild) {
        listEl.scrollTop = 0;
      }
    });

    render();
  })();

  /* ── 링크 복사 & 연도 ───────────────────────────────── */
  (function footerBits() {
    var yearEl = $('#year');
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());

    var shareBtn = $('#share');
    if (!shareBtn) return;

    function legacyCopy(text) {
      var area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.top = '-1000px';
      document.body.appendChild(area);
      area.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      document.body.removeChild(area);
      return ok;
    }

    shareBtn.addEventListener('click', function () {
      var url = window.location.href;
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(url).then(function () {
          toast('주소를 복사했어요');
        }).catch(function () {
          toast(legacyCopy(url) ? '주소를 복사했어요' : '주소를 복사하지 못했어요');
        });
        return;
      }
      toast(legacyCopy(url) ? '주소를 복사했어요' : '주소를 복사하지 못했어요');
    });
  })();

})();
