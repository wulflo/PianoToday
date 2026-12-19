import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { RepertoirePage } from '../src/pages/RepertoirePage'
import { SettingsProvider } from '../src/state/settings'

const { pieces } = vi.hoisted(() => ({
  pieces: [
    {
      id: 'piece.alpha',
      title: 'Alpha',
      composerDisplay: 'Anónimo',
      level: 1,
      license: { license: 'cc0-1.0' },
    },
    {
      id: 'piece.beta',
      title: 'Beta',
      composerDisplay: 'Frédéric Chopin',
      level: 2,
      license: { license: 'cc0-1.0' },
    },
    {
      id: 'piece.gamma',
      title: 'Gamma',
      composerDisplay: 'Anónimo',
      level: 2,
      license: { license: 'cc0-1.0' },
    },
  ],
}))

vi.mock('../src/content/repertoire', () => ({
  loadAllRepertoirePieces: vi.fn(async () => pieces),
}))

function renderPage() {
  return render(
    <SettingsProvider>
      <RepertoirePage />
    </SettingsProvider>,
  )
}

describe('Repertorio — filtros del catálogo', () => {
  it('filtra por nivel y por texto, y avisa cuando no hay coincidencias', async () => {
    const user = userEvent.setup()
    renderPage()

    expect(await screen.findByText('Alpha')).toBeInTheDocument()
    expect(screen.getByText('Beta')).toBeInTheDocument()
    expect(screen.getByText('Gamma')).toBeInTheDocument()
    expect(screen.getByText('3 de 3 piezas')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Nivel 2' }))
    expect(screen.queryByText('Alpha')).not.toBeInTheDocument()
    expect(screen.getByText('Beta')).toBeInTheDocument()
    expect(screen.getByText('2 de 3 piezas')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Todos' }))
    await user.type(screen.getByLabelText('Buscar pieza o compositor'), 'chopin')
    expect(screen.queryByText('Alpha')).not.toBeInTheDocument()
    expect(screen.getByText('Beta')).toBeInTheDocument()
    expect(screen.getByText('1 de 3 piezas')).toBeInTheDocument()

    await user.clear(screen.getByLabelText('Buscar pieza o compositor'))
    await user.type(screen.getByLabelText('Buscar pieza o compositor'), 'zzz')
    expect(screen.getByText('Ninguna pieza coincide con el filtro.')).toBeInTheDocument()
  })
})
