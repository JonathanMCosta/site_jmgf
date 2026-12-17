const CONFIG = window.JMGF_CONFIG || {
  siteUrl: '/',
  contact: {
    email: 'contato@jmgf.com.br',
    phoneLabel: '(13) 99700-0000',
    whatsappUrl: 'https://wa.me/5513997000000',
  },
  links: {
    sanavita: 'https://sanavita.com.br',
  },
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function qs(selector, root = document) {
  return root.querySelector(selector)
}

function qsa(selector, root = document) {
  return Array.from(root.querySelectorAll(selector))
}

function setupMeta() {
  const canonical = qs('[data-canonical]')
  if (canonical && CONFIG.siteUrl) {
    canonical.setAttribute('href', CONFIG.siteUrl)
  }

  const brandTag = qs('.brand__tag')
  if (brandTag && CONFIG.tagline) {
    brandTag.textContent = CONFIG.tagline
  }
}

function setupSanavitaLinks() {
  const url = CONFIG.links?.sanavita
  if (!url) return
  qsa('[data-sanavita-link]').forEach((el) => {
    el.href = url
  })
}

function setupYear() {
  const year = qs('[data-year]')
  if (year) year.textContent = String(new Date().getFullYear())
}

function setupContactLinks() {
  const { email, phoneLabel, whatsappUrl } = CONFIG.contact || {}
  const emailEl = qs('[data-contact-email]')
  const waEl = qs('[data-contact-whatsapp]')

  if (emailEl && email) {
    emailEl.textContent = email
    emailEl.href = `mailto:${email}`
  }

  if (waEl && whatsappUrl) {
    waEl.textContent = phoneLabel || 'WhatsApp'
    waEl.href = whatsappUrl
  }
}

function setupHeader() {
  const header = qs('.header')
  const onScroll = () => {
    header?.classList.toggle('header--scrolled', window.scrollY > 8)
  }
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
}

function setupNav() {
  const toggle = qs('[data-nav-toggle]')
  const nav = qs('[data-nav]')
  if (!toggle || !nav) return

  const close = () => {
    nav.classList.remove('nav--open')
    toggle.setAttribute('aria-expanded', 'false')
  }

  toggle.addEventListener('click', () => {
    const open = !nav.classList.contains('nav--open')
    nav.classList.toggle('nav--open', open)
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false')
  })

  qsa('a', nav).forEach((link) => {
    link.addEventListener('click', close)
  })

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') close()
  })
}

function setupNavHighlight() {
  const links = qsa('[data-nav-link]')
  if (!links.length) return

  const sections = links
    .map((link) => {
      const id = link.getAttribute('href')?.slice(1)
      return id ? document.getElementById(id) : null
    })
    .filter(Boolean)

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return
        const id = entry.target.id
        links.forEach((link) => {
          link.classList.toggle('is-active', link.getAttribute('href') === `#${id}`)
        })
      })
    },
    { rootMargin: '-45% 0px -45% 0px', threshold: 0 }
  )

  sections.forEach((section) => observer.observe(section))
}

function showFieldError(form, field, message) {
  const input = qs(`[name="${field}"]`, form)
  const error = qs(`[data-error-for="${field}"]`, form)
  if (error) error.textContent = message
  if (input) input.setAttribute('aria-invalid', message ? 'true' : 'false')
}

function clearFormErrors(form) {
  qsa('[data-error-for]', form).forEach((el) => {
    el.textContent = ''
  })
  qsa('input, textarea', form).forEach((el) => {
    el.removeAttribute('aria-invalid')
  })
}

function validateForm(form) {
  const nome = String(form.nome.value || '').trim()
  const email = String(form.email.value || '').trim()
  const mensagem = String(form.mensagem.value || '').trim()
  let valid = true

  clearFormErrors(form)

  if (nome.length < 2) {
    showFieldError(form, 'nome', 'Informe seu nome.')
    valid = false
  }

  if (!EMAIL_RE.test(email)) {
    showFieldError(form, 'email', 'Informe um e-mail válido.')
    valid = false
  }

  if (mensagem.length < 10) {
    showFieldError(form, 'mensagem', 'Descreva sua mensagem (mínimo 10 caracteres).')
    valid = false
  }

  return valid
}

function setupForm() {
  const form = qs('#form-contato')
  const note = qs('#form-note')
  if (!form || !note) return

  const contactEmail = CONFIG.contact?.email || 'contato@jmgf.com.br'

  form.addEventListener('submit', (event) => {
    event.preventDefault()
    if (!validateForm(form)) {
      note.hidden = false
      note.classList.add('form__note--error')
      note.textContent = 'Revise os campos destacados.'
      return
    }

    const interesse = form.interesse.options[form.interesse.selectedIndex].text
    const empresa = String(form.empresa.value || '').trim()
    const telefone = String(form.telefone.value || '').trim()
    const body = [
      `Nome: ${form.nome.value.trim()}`,
      empresa ? `Empresa: ${empresa}` : null,
      `E-mail: ${form.email.value.trim()}`,
      telefone ? `Telefone: ${telefone}` : null,
      `Interesse: ${interesse}`,
      '',
      form.mensagem.value.trim(),
    ]
      .filter(Boolean)
      .join('\n')

    const subject = encodeURIComponent(`Contato JMGF — ${interesse}`)
    const mailBody = encodeURIComponent(body)
    window.location.href = `mailto:${contactEmail}?subject=${subject}&body=${mailBody}`

    note.hidden = false
    note.classList.remove('form__note--error')
    note.textContent =
      'Seu cliente de e-mail foi aberto. Se nada abrir, use os canais diretos.'
  })
}

setupMeta()
setupSanavitaLinks()
setupYear()
setupContactLinks()
setupHeader()
setupNav()
setupNavHighlight()
setupForm()