import { describe, expect, it } from 'vitest'
import { chooseComplement } from '../scripts/suggest-lesson-complements'

const base = {
  id: 'lesson.x',
  moduleId: 'M0',
  titleEs: '',
  summaryEs: '',
  objectivesEs: [],
  sections: [],
  skillIds: [],
  exerciseIds: [],
  minutes: 8,
}

describe('heurístico de complementos por lección', () => {
  it('prefiere un truco mnemotécnico para leer notas', () => {
    const lesson = {
      ...base,
      titleEs: 'Leer notas en el pentagrama',
      summaryEs: 'Reconocer y ubicar notas',
    }
    expect(chooseComplement(lesson)).toBe('mnemonic')
  })

  it('penaliza repetir el tipo de la lección anterior', () => {
    const lesson = {
      ...base,
      titleEs: 'Práctica y repaso',
      summaryEs: 'Estudio y hábitos',
    }
    const first = chooseComplement(lesson)
    expect(chooseComplement(lesson, [first])).not.toBe(first)
  })

  it('no propone efeméride sin una fecha o hecho datable', () => {
    expect(chooseComplement(base)).not.toBe('ephemeris')
  })

  it('propone ciencia del aprendizaje para una lección de práctica', () => {
    const lesson = {
      ...base,
      titleEs: 'Cómo practicar',
      summaryEs: 'Metas, tiempo y descanso en cada sesión de estudio',
    }
    expect(chooseComplement(lesson)).toBe('learning-science')
  })
})
