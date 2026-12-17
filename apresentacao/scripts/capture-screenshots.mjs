/**
 * Captura telas do Portal do Paciente (mock E2E) e login do Painel de Controle.
 * Uso: node capture-screenshots.mjs
 */
import { spawn } from 'node:child_process'
import { mkdir } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from '@playwright/test'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const OUT = path.join(__dirname, '..', 'assets', 'capturas')
const PROJETOS = path.resolve(__dirname, '../../..')
const PORTAL_ROOT = path.join(PROJETOS, 'sanavita_patient_portal')
const PANEL_ROOT = path.join(PROJETOS, 'sanavita_control_panel', 'app')

const WEB_PORT = 5199
const API_PORT = 8799
const PANEL_PORT = 5174

function wait(ms) {
  return new Promise((r) => setTimeout(r, ms))
}

async function waitForUrl(url, timeoutMs = 60_000) {
  const start = Date.now()
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url)
      if (res.ok) return
    } catch {
      // retry
    }
    await wait(400)
  }
  throw new Error(`Timeout aguardando ${url}`)
}

function run(command, args, opts = {}) {
  return spawn(command, args, {
    stdio: 'ignore',
    shell: true,
    ...opts,
  })
}

async function capturePortal() {
  const mock = run('node', ['e2e/mock-api.mjs'], {
    cwd: PORTAL_ROOT,
    env: { ...process.env, E2E_API_PORT: String(API_PORT) },
  })

  const vite = run(
    'npx',
    ['vite', '--host', '127.0.0.1', `--port`, String(WEB_PORT), '--strictPort'],
    {
      cwd: PORTAL_ROOT,
      env: {
        ...process.env,
        VITE_API_URL: '/api/v1/',
        VITE_DEV_API_TARGET: `http://127.0.0.1:${API_PORT}`,
      },
    }
  )

  try {
    await waitForUrl(`http://127.0.0.1:${WEB_PORT}/`)
    const browser = await chromium.launch()
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })

    await page.goto(`http://127.0.0.1:${WEB_PORT}/portal-paciente/login`)
    await page.waitForLoadState('networkidle')
    await page.screenshot({ path: path.join(OUT, 'portal-login.png'), fullPage: false })

    await page.getByLabel('E-mail').fill('paciente@example.com')
    await page.getByLabel('Senha').fill('Senha1234!')
    await page.getByRole('button', { name: 'Entrar' }).click()
    await page.waitForURL(/\/portal-paciente\/inicio/)
    await page.waitForLoadState('networkidle')
    await page.screenshot({ path: path.join(OUT, 'portal-inicio.png'), fullPage: false })

    await page.goto(`http://127.0.0.1:${WEB_PORT}/portal-paciente/consultas`)
    await page.waitForLoadState('networkidle')
    await page.screenshot({ path: path.join(OUT, 'portal-consultas.png'), fullPage: false })

    await page.goto(`http://127.0.0.1:${WEB_PORT}/portal-paciente/agendar`)
    await page.waitForLoadState('networkidle')
    await page.screenshot({ path: path.join(OUT, 'portal-agendar.png'), fullPage: false })

    await browser.close()
  } finally {
    vite.kill('SIGTERM')
    mock.kill('SIGTERM')
  }
}

async function capturePanelLogin() {
  const vite = run('npx', ['vite', '--host', '127.0.0.1', `--port`, String(PANEL_PORT), '--strictPort'], {
    cwd: PANEL_ROOT,
    env: {
      ...process.env,
      VITE_API_URL: 'http://127.0.0.1:8001/api/v1',
    },
  })

  try {
    await waitForUrl(`http://127.0.0.1:${PANEL_PORT}/login`)
    const browser = await chromium.launch()
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
    await page.goto(`http://127.0.0.1:${PANEL_PORT}/login`)
    await page.waitForLoadState('networkidle')
    await wait(800)
    await page.screenshot({ path: path.join(OUT, 'painel-login.png'), fullPage: false })
    await browser.close()
  } finally {
    vite.kill('SIGTERM')
  }
}

await mkdir(OUT, { recursive: true })
console.log('Capturando portal do paciente...')
await capturePortal()
console.log('Capturando login do painel de controle...')
await capturePanelLogin()
console.log('Capturas salvas em', OUT)