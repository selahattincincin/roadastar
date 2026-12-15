// Roadastar ana sayfası: radyo künyesi tarihi, kilometre taşı, dünya ve güç modu sekmeleri, sürüm geçmişi çapası.
// Analitik, çerez, dış istek yok. demo.js (mini oyun) ayrıdır.
(() => {
  const $ = (s, r = document) => r.querySelector(s)
  const all = (s, r = document) => [...r.querySelectorAll(s)]
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  const wait = ms => new Promise(r => setTimeout(r, ms))
  const locale = document.currentScript?.dataset.locale || document.documentElement.lang

  // ---- Künye: bugünün tarihi, radyo bandı gibi büyük harf
  const date = $('#mh-date')
  if (date) {
    const now = new Date(), part = o => now.toLocaleDateString(locale, o)
    date.textContent = `${part({ weekday: 'short' })} ${part({ day: 'numeric' })} ${part({ month: 'short' })}`.replace(/\./g, '').toLocaleUpperCase(locale)
  }

  // ---- Kilometre taşı: kaydırma yüzdesi → 0…21 km (yedi dünya × 3 km)
  const fill = $('#km-fill'), val = $('#km-val')
  if (fill && val) {
    let ticking = false
    const update = () => {
      ticking = false
      const max = document.documentElement.scrollHeight - innerHeight
      const p = max > 0 ? Math.min(1, scrollY / max) : 0
      fill.style.transform = `scaleY(${p})`
      val.textContent = Math.round(p * 21)
    }
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update) } }, { passive: true })
    update()
  }

  // ---- Sekmeli sahne: tek telefon, sekmeler sırayla döner; aralarında kısa "tünel" kararması
  const stage = (section, onShow) => {
    const tabs = all('.tabs button', section), img = $('.phone img', section), pp = $('.pp', section)
    if (!tabs.length || !img || !pp) return
    let cur = -1, playing = !reduced, timer = 0, token = 0, visible = false
    const show = async k => {
      const my = ++token
      cur = k
      tabs.forEach((b, j) => b.setAttribute('aria-pressed', j === k))
      onShow?.(tabs[k])
      img.parentElement.classList.add('dark')
      await wait(reduced ? 0 : 260)
      if (my !== token) return
      img.src = tabs[k].dataset.shot
      img.alt = tabs[k].dataset.alt || tabs[k].textContent.trim()
      img.parentElement.classList.remove('dark')
    }
    const schedule = () => {
      clearTimeout(timer)
      if (playing && visible) timer = setTimeout(() => { show((cur + 1) % tabs.length); schedule() }, 3200)
    }
    const setPlaying = v => {
      playing = v
      pp.setAttribute('aria-label', v ? pp.dataset.pause : pp.dataset.play)
      pp.firstElementChild.textContent = v ? '❙❙' : '▶'
      schedule()
    }
    tabs.forEach((b, k) => b.addEventListener('click', () => { show(k); setPlaying(false) }))
    pp.addEventListener('click', () => setPlaying(!playing))
    // Yalnız ekrandayken döner; görüntüler ilk görünüşte önceden yüklenir
    new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      if (visible && !section.dataset.warm) {
        section.dataset.warm = '1'
        tabs.forEach(b => { const im = new Image(); im.src = b.dataset.shot })
      }
      schedule()
    }, { threshold: 0.35 }).observe(section)
    show(0)
    setPlaying(playing)
  }
  const worlds = $('#worlds'), modes = $('#modes')
  if (worlds) stage(worlds)
  if (modes) stage(modes, b => { modes.dataset.mode = b.dataset.mode })

  // ---- Sürüm geçmişi: #version-history ile gelinirse kapalı bölümü aç
  const openTarget = () => {
    const t = location.hash && document.getElementById(location.hash.slice(1))
    const d = t && t.closest('details')
    if (d) { d.open = true; t.scrollIntoView() }
  }
  addEventListener('hashchange', openTarget)
  openTarget()
})()
