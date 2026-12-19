import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

/**
 * PNB — Protocolo de controles sin borde.
 *
 * La capa vive al final de `styles.css` y es la que gana la cascada, así que
 * estos tests la protegen a ella y no a los bloques anteriores.
 */
const css = readFileSync(join(process.cwd(), 'src', 'styles.css'), 'utf8')
const layer = css.slice(css.indexOf('PNB — Protocolo de controles sin borde (toda la UI)'))

describe('PNB — protocolo de controles sin borde', () => {
  it('define el relleno de acento para claro y oscuro', () => {
    expect(layer).toContain('--pnb-fill: 30%')
    expect(layer).toContain('--pnb-fill-hover: 40%')
    expect(layer).toMatch(/\[data-theme='dark'\][^]*--pnb-fill:\s*22%/)
    expect(layer).toContain('--pnb-text: color-mix')
  })

  it('quita borde y sombra de contenedores y controles', () => {
    expect(layer).toMatch(/\.panel,[^]*?\{[^}]*border: 0;[^}]*box-shadow: none;/)
    expect(layer).toMatch(
      /\.site-nav a,[^]*?\{[^}]*border: 0;[^}]*box-shadow: none;/,
    )
    expect(layer).toContain('border-radius: var(--radius-md)')
    expect(layer).not.toContain('!important')
  })

  it('usa acento sólido en estados activos y relleno medido en reposo', () => {
    expect(layer).toMatch(
      /\.button-primary,[^]*?\{[^}]*background: var\(--accent\);[^}]*color: var\(--on-primary\)/,
    )
    expect(layer).toContain(
      'color-mix(in srgb, var(--accent) var(--pnb-fill), var(--pnb-surface))',
    )
  })

  it('quita la apariencia nativa de los campos y les da superficie hundida', () => {
    expect(layer).toMatch(
      /textarea\s*\{[^}]*background: var\(--surface-container-low\);[^}]*appearance: none;/,
    )
  })

  it('respeta las excepciones de piano y muestras de color', () => {
    expect(layer).not.toMatch(/\.piano-key[^{]*\{[^}]*border:\s*0/)
    expect(layer).toMatch(/\.accent-swatch\s*\{[^}]*border-radius/)
  })
})
