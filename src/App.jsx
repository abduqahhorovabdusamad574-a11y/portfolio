import { useState, useEffect, useRef } from 'react'
import './App.css'

/* ═══════════════════════════════════════════
   HOOKS
   ═══════════════════════════════════════════ */

/* Text scramble effect */
function useScramble(text, trigger = true, speed = 40) {
  const [display, setDisplay] = useState('')
  const chars = '!@#$%^&*()_+-=[]{}|;:,.<>?/~`ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'

  useEffect(() => {
    if (!trigger) return
    let iteration = 0
    const interval = setInterval(() => {
      setDisplay(
        text
          .split('')
          .map((char, i) => {
            if (i < iteration) return text[i]
            return chars[Math.floor(Math.random() * chars.length)]
          })
          .join('')
      )
      iteration += 1 / 2
      if (iteration >= text.length) clearInterval(interval)
    }, speed)
    return () => clearInterval(interval)
  }, [text, trigger, speed])

  return display
}

/* Scroll reveal */
function useReveal(delay = 0) {
  const ref = useRef(null)
  const [on, setOn] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const obs = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setTimeout(() => setOn(true), delay)
          obs.unobserve(el)
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [delay])

  return [ref, on]
}

/* In-view for skill bars */
function useInView(threshold = 0.3) {
  const ref = useRef(null)
  const [active, setActive] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) setActive(true) },
      { threshold }
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [threshold])
  return [ref, active]
}

/* ═══════════════════════════════════════════
   MAGNETIC CURSOR
   ═══════════════════════════════════════════ */
function Cursor() {
  const dotRef = useRef(null)
  const ringRef = useRef(null)
  const pos = useRef({ x: 0, y: 0 })
  const [expand, setExpand] = useState(false)

  useEffect(() => {
    const move = (e) => {
      pos.current = { x: e.clientX, y: e.clientY }
      if (dotRef.current) {
        dotRef.current.style.transform = `translate(${e.clientX}px, ${e.clientY}px) translate(-50%, -50%)`
      }
    }
    const animate = () => {
      if (ringRef.current) {
        ringRef.current.style.transform = `translate(${pos.current.x}px, ${pos.current.y}px) translate(-50%, -50%)`
      }
      requestAnimationFrame(animate)
    }
    const over = (e) => {
      if (e.target.closest('a, button, .project-card, .magnetic-target')) setExpand(true)
    }
    const out = () => setExpand(false)

    document.addEventListener('mousemove', move)
    document.addEventListener('mouseover', over)
    document.addEventListener('mouseout', out)
    const raf = requestAnimationFrame(animate)
    return () => {
      document.removeEventListener('mousemove', move)
      document.removeEventListener('mouseover', over)
      document.removeEventListener('mouseout', out)
      cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <>
      <div ref={dotRef} className="cursor-dot" />
      <div ref={ringRef} className={`cursor-ring ${expand ? 'expand' : ''}`} />
    </>
  )
}

/* ═══════════════════════════════════════════
   NAVBAR
   ═══════════════════════════════════════════ */
function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 60)
    window.addEventListener('scroll', h)
    return () => window.removeEventListener('scroll', h)
  }, [])

  const links = ['About', 'Skills', 'Projects', 'Education', 'Contact']

  return (
    <nav className={`nav ${scrolled ? 'nav--scrolled' : ''}`}>
      <a href="#hero" className="nav__logo">
        A<span className="nav__dot">.</span>A
      </a>

      <button className="nav__toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label="Menu">
        <span className={`nav__burger ${menuOpen ? 'open' : ''}`} />
      </button>
      <ul className={`nav__links ${menuOpen ? 'nav__links--open' : ''}`}>
        {links.map((l) => (
          <li key={l}>
            <a href={`#${l.toLowerCase()}`} onClick={() => setMenuOpen(false)}>{l}</a>
          </li>
        ))}
      </ul>
    </nav>
  )
}

/* ═══════════════════════════════════════════
   HERO
   ═══════════════════════════════════════════ */
function Hero() {
  const [loaded, setLoaded] = useState(false)
  useEffect(() => { setTimeout(() => setLoaded(true), 300) }, [])

  const name1 = useScramble('ABDUSAMAD', loaded, 35)
  const name2 = useScramble('ABDUQAHHOROV', loaded, 35)

  return (
    <section id="hero" className="hero">
      {/* Noise overlay */}
      <div className="noise" />

      {/* Grid lines */}
      <div className="hero__grid" />

      {/* Glow orb */}
      <div className="hero__orb" />

      <div className="hero__content">
        <div className={`hero__label ${loaded ? 'reveal' : ''}`}>
          <span className="hero__label-line" />
          <span>FRONTEND DEVELOPER</span>
        </div>

        <h1 className="hero__name">
          <span className={`hero__line ${loaded ? 'reveal' : ''}`}>
            <span className="hero__text">{name1}</span>
          </span>
          <span className={`hero__line hero__line--accent ${loaded ? 'reveal' : ''}`}>
            <span className="hero__text">{name2}</span>
          </span>
        </h1>

        <p className={`hero__sub ${loaded ? 'reveal' : ''}`}>
          Veb-sayt yarataman. Chiroyli, tezkor, foydalanuvchiga qulay.
        </p>

        <div className={`hero__actions ${loaded ? 'reveal' : ''}`}>
          <a href="#projects" className="btn magnetic-target">
            <span className="btn__text">Loyihalarim</span>
            <span className="btn__arrow">→</span>
          </a>
          <a href="#contact" className="btn btn--ghost magnetic-target">
            <span className="btn__text">Bog'lanish</span>
          </a>
        </div>
      </div>

      <div className={`hero__scroll ${loaded ? 'reveal' : ''}`}>
        <div className="hero__scroll-line" />
        <span>SCROLL</span>
      </div>
    </section>
  )
}

/* ═══════════════════════════════════════════
   MARQUEE
   ═══════════════════════════════════════════ */
function Marquee() {
  const items = ['React', 'JavaScript', 'Tailwind CSS', 'HTML5', 'CSS3', 'Git', 'Vite', 'UI/UX', 'Responsive']
  const doubled = [...items, ...items, ...items]

  return (
    <div className="marquee">
      <div className="marquee__track">
        {doubled.map((s, i) => (
          <span key={i} className="marquee__item magnetic-target">
            <span>{s}</span>
            <span className="marquee__diamond" />
          </span>
        ))}
      </div>
    </div>
  )
}

/* ═══════════════════════════════════════════
   ABOUT
   ═══════════════════════════════════════════ */
function About() {
  const [hRef, hOn] = useReveal(0)
  const [tRef, tOn] = useReveal(150)
  const [p1Ref, p1On] = useReveal(250)
  const [p2Ref, p2On] = useReveal(350)
  const [sRef, sOn] = useReveal(450)
  const [qRef, qOn] = useReveal(200)

  return (
    <section id="about" className="about">
      <div className="about__container">
        <div className="about__left">
          <div ref={hRef} className={`eyebrow r ${hOn ? 'on' : ''}`}>
            <span className="eyebrow__num">01</span>
            <span className="eyebrow__line" />
            <span>MEN HAQIMDA</span>
          </div>
          <h2 ref={tRef} className={`about__title r ${tOn ? 'on' : ''}`}>
            O'z ishimni sevaman
          </h2>
          <p ref={p1Ref} className={`about__text r ${p1On ? 'on' : ''}`}>
            Men — <strong>Abdusamad Abduqahhorov</strong>, Junior Frontend Developer.
            Veb-dasturlashga ishqiyonaman va har kuni o'z bilimlarimni oshirishga
            harakat qilaman.
          </p>
          <p ref={p2Ref} className={`about__text r ${p2On ? 'on' : ''}`}>
            <strong>Mars IT School</strong> da o'qib, React, Tailwind CSS, JavaScript
            va boshqa zamonaviy texnologiyalarni puxta o'zlashtirdim.
            Har bir loyihada foydalanuvchi tajribasini eng yuqori darajaga
            ko'tarishga intilaman.
          </p>
          <div ref={sRef} className={`about__stats r ${sOn ? 'on' : ''}`}>
            <div className="stat">
              <span className="stat__num">5+</span>
              <span className="stat__label">TEXNOLOGIYA</span>
            </div>
            <div className="stat">
              <span className="stat__num">2+</span>
              <span className="stat__label">LOYIHA</span>
            </div>
            <div className="stat">
              <span className="stat__num">∞</span>
              <span className="stat__label">ISHQIYON</span>
            </div>
          </div>
        </div>
        <div ref={qRef} className={`about__right r ${qOn ? 'on' : ''}`}>
          <blockquote className="about__quote">
            "Kod — bu muhandislik, <br />
            <span className="about__quote-accent">dizayn — bu san'at.</span>"
          </blockquote>
        </div>
      </div>
    </section>
  )
}

/* ═══════════════════════════════════════════
   SKILLS
   ═══════════════════════════════════════════ */
function Skills() {
  const [hRef, hOn] = useReveal(0)
  const [tRef, tOn] = useReveal(100)

  const skills = [
    { name: 'HTML5', level: 90, color: '#E34F26' },
    { name: 'CSS3', level: 85, color: '#1572B6' },
    { name: 'JavaScript', level: 75, color: '#F7DF1E' },
    { name: 'React', level: 70, color: '#61DAFB' },
    { name: 'Tailwind CSS', level: 80, color: '#06B6D4' },
    { name: 'Git', level: 60, color: '#F05032' },
  ]

  return (
    <section id="skills" className="skills">
      <div className="skills__container">
        <div ref={hRef} className={`eyebrow r ${hOn ? 'on' : ''}`}>
          <span className="eyebrow__num">02</span>
          <span className="eyebrow__line" />
          <span>KO'NIKMALARIM</span>
        </div>
        <h2 ref={tRef} className={`skills__title r ${tOn ? 'on' : ''}`}>
          Texnologiyalar
        </h2>
        <div className="skills__grid">
          {skills.map((s, i) => (
            <SkillRow key={s.name} {...s} delay={200 + i * 100} />
          ))}
        </div>
      </div>
    </section>
  )
}

function SkillRow({ name, level, color, delay }) {
  const [ref, active] = useInView(0.3)
  const [rRef, on] = useReveal(delay)

  return (
    <div ref={rRef} className={`skill r ${on ? 'on' : ''}`}>
      <div ref={ref} className="skill__head">
        <span className="skill__name">{name}</span>
        <span className="skill__pct" style={{ color }}>{level}%</span>
      </div>
      <div className="skill__bar">
        <div
          className="skill__fill"
          style={{
            width: active ? `${level}%` : '0%',
            background: `linear-gradient(90deg, ${color}, ${color}88)`,
          }}
        />
      </div>
    </div>
  )
}

/* ═══════════════════════════════════════════
   STATEMENT
   ═══════════════════════════════════════════ */
function Statement() {
  const [ref, on] = useReveal(0)

  return (
    <div ref={ref} className={`statement r ${on ? 'on' : ''}`}>
      <p className="statement__text">
        Kod orqali <span className="accent">orzu</span> qilaman,
        <br />
        interfeys orqali <span className="accent">ta'sir</span> qilaman
      </p>
    </div>
  )
}

/* ═══════════════════════════════════════════
   PROJECTS
   ═══════════════════════════════════════════ */
function Projects() {
  const [hRef, hOn] = useReveal(0)
  const [tRef, tOn] = useReveal(100)

  const projects = [
    {
      num: '01',
      title: 'Samolyot Chipta',
      desc: "Aviachiptalarni qidirish va band qilish uchun React va Tailwind CSS da yaratilgan zamonaviy veb-platforma.",
      tags: ['React', 'Tailwind CSS', 'JavaScript'],
      github: '#',
      live: 'https://samalyot-chipta.vercel.app/',
    },
    {
      num: '02',
      title: "O'quv Markazi Platformasi",
      desc: "O'quv markazi uchun yaratilgan to'liq Full-Stack platforma. O'rnatilgan AI Chatbot, Admin panel, kurslar boshqaruvi va ko'p tillilik qo'llab-quvvatlanadi.",
      tags: ['React', 'Node.js', 'Express', 'MongoDB'],
      github: '#',
      live: '#',
    },
  ]

  return (
    <section id="projects" className="projects">
      <div className="projects__container">
        <div ref={hRef} className={`eyebrow r ${hOn ? 'on' : ''}`}>
          <span className="eyebrow__num">03</span>
          <span className="eyebrow__line" />
          <span>LOYIHALARIM</span>
        </div>
        <h2 ref={tRef} className={`projects__title r ${tOn ? 'on' : ''}`}>
          Tanlangan ishlar
        </h2>
        <div className="projects__grid">
          {projects.map((p, i) => (
            <ProjectCard key={i} {...p} delay={200 + i * 200} />
          ))}
        </div>
      </div>
    </section>
  )
}

function ProjectCard({ num, title, desc, tags, github, live, delay }) {
  const [ref, on] = useReveal(delay)
  const isClickable = live && live !== '#'

  const handleCardClick = (e) => {
    if (e.target.closest('a[aria-label="GitHub"]')) return
    if (isClickable) {
      window.open(live, '_blank', 'noopener,noreferrer')
    }
  }

  return (
    <div ref={ref} className={`project-card r ${on ? 'on' : ''}`}>
      <div 
        className="project-card__inner magnetic-target"
        onClick={handleCardClick}
        style={{ cursor: isClickable ? 'pointer' : 'default' }}
        title={isClickable ? "Loyihani yangi oynada ochish" : ""}
      >
        <div className="project-card__top">
          <span className="project-card__num">{num}</span>
          <div className="project-card__links">
            <a href={github} target="_blank" rel="noopener noreferrer" aria-label="GitHub" onClick={(e) => e.stopPropagation()}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
              </svg>
            </a>
            {isClickable && (
              <a href={live} target="_blank" rel="noopener noreferrer" aria-label="Live" onClick={(e) => e.stopPropagation()}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                  <polyline points="15 3 21 3 21 9" />
                  <line x1="10" y1="14" x2="21" y2="3" />
                </svg>
              </a>
            )}
          </div>
        </div>
        <h3 className="project-card__title">{title}</h3>
        <p className="project-card__desc">{desc}</p>
        <div className="project-card__tags">
          {tags.map((t) => (
            <span key={t} className="tag">{t}</span>
          ))}
        </div>
      </div>
    </div>
  )
}

/* ═══════════════════════════════════════════
   EDUCATION
   ═══════════════════════════════════════════ */
function Education() {
  const [hRef, hOn] = useReveal(0)
  const [tRef, tOn] = useReveal(100)
  const [iRef, iOn] = useReveal(250)

  return (
    <section id="education" className="edu">
      <div className="edu__container">
        <div ref={hRef} className={`eyebrow r ${hOn ? 'on' : ''}`}>
          <span className="eyebrow__num">04</span>
          <span className="eyebrow__line" />
          <span>TA'LIMIM</span>
        </div>
        <h2 ref={tRef} className={`edu__title r ${tOn ? 'on' : ''}`}>
          Ta'lim yo'lim
        </h2>
        <div ref={iRef} className={`edu__card r ${iOn ? 'on' : ''}`}>
          <div className="edu__card-glow" />
          <span className="edu__date">2025 — DAVOM ETMOQDA</span>
          <h3 className="edu__school">Mars IT School</h3>
          <p className="edu__desc">
            Frontend dasturlash kursi. HTML, CSS, JavaScript, React va boshqa
            zamonaviy texnologiyalarni o'rgandim.
          </p>
        </div>
      </div>
    </section>
  )
}

/* ═══════════════════════════════════════════
   CONTACT
   ═══════════════════════════════════════════ */
function Contact() {
  const [hRef, hOn] = useReveal(0)
  const [tRef, tOn] = useReveal(100)
  const [iRef, iOn] = useReveal(200)

  return (
    <section id="contact" className="contact">
      <div className="contact__container">
        <div ref={hRef} className={`eyebrow r ${hOn ? 'on' : ''}`}>
          <span className="eyebrow__num">05</span>
          <span className="eyebrow__line" />
          <span>BOG'LANISH</span>
        </div>
        <h2 ref={tRef} className={`contact__title r ${tOn ? 'on' : ''}`}>
          Keling, ishlashamiz
        </h2>
        <p ref={iRef} className={`contact__intro r ${iOn ? 'on' : ''}`}>
          Loyihaingiz haqida gaplashishga tayyor. Menga xabar yozing!
        </p>
        <div className="contact__links">
          <a href="mailto:abdusamadabduqahhorov574@gmail.com" className="contact__link magnetic-target">
            <span className="contact__link-label">EMAIL</span>
            <span className="contact__link-value">abduqahhorovabdusamad574@gmail.com</span>
            <span className="contact__link-arrow">→</span>
          </a>
          <a href="tel:+998945710168" className="contact__link magnetic-target">
            <span className="contact__link-label">TELEFON</span>
            <span className="contact__link-value">+998 94 571 01 68</span>
            <span className="contact__link-arrow">→</span>
          </a>
          <a href="https://t.me/" target="_blank" rel="noopener noreferrer" className="contact__link magnetic-target">
            <span className="contact__link-label">TELEGRAM</span>
            <span className="contact__link-value">Abduqahhorov_571</span>
            <span className="contact__link-arrow">→</span>
          </a>
        </div>
      </div>
    </section>
  )
}

/* ═══════════════════════════════════════════
   FOOTER
   ═══════════════════════════════════════════ */
function Footer() {
  return (
    <footer className="footer">
      <span>DESIGNED & BUILT BY <strong>ABDUSAMAD</strong></span>
      <span>© {new Date().getFullYear()}</span>
    </footer>
  )
}

/* ═══════════════════════════════════════════
   APP
   ═══════════════════════════════════════════ */
export default function App() {
  return (
    <div className="app">
      <Cursor />
      <Navbar />
      <Hero />
      <Marquee />
      <About />
      <Skills />
      <Statement />
      <Projects />
      <Education />
      <Contact />
      <Footer />
    </div>
  )
}
