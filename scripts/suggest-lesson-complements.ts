#!/usr/bin/env node
/**
 * Heurístico de complementos por lección (solo lectura).
 *
 * Propone qué tipo de dato pedagógico encaja mejor en cada lección:
 * `mnemonic`, `history`, `etymology`, `common-error`, `learning-science`,
 * `listening` o `ephemeris`. Puntúa señales del título, resumen, objetivos,
 * secciones y habilidades, y penaliza repetir el tipo de las dos lecciones
 * anteriores del mismo módulo (Sistema A2, skill `lecciones-modulos`).
 *
 * Uso: npx tsx scripts/suggest-lesson-complements.ts
 */
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

const LESSONS_DIR = join(process.cwd(), 'content', 'lessons')

export const COMPLEMENT_TYPES = [
  'mnemonic',
  'history',
  'etymology',
  'common-error',
  'learning-science',
  'listening',
  'ephemeris',
] as const

export type ComplementType = (typeof COMPLEMENT_TYPES)[number]

export interface LessonLike {
  id: string
  moduleId: string
  titleEs: string
  summaryEs: string
  objectivesEs?: string[]
  minutes?: number
  skillIds?: string[]
  exerciseIds?: string[]
  sections?: Array<{ kind?: string; titleEs?: string; bodyEs?: string }>
}

interface SignalRule {
  re: RegExp
  weight: number
}

const SIGNALS: Record<ComplementType, SignalRule[]> = {
  mnemonic: [
    {
      re: /leer|reconocer|memoriz|ubicar|identificar|armadura|sostenido|bemol|escala|círculo de quintas|intervalo|acorde|digitación|dedo|tecla/i,
      weight: 3,
    },
  ],
  history: [
    {
      re: /compositor|obra|sonata|sinfon|barroco|clásic|romántic|renacim|época|siglo|concierto|ópera|fortepiano|instrumento/i,
      weight: 3,
    },
    { re: /clave|compás|tonalidad|forma|motivo|frase|piano/i, weight: 1 },
  ],
  etymology: [
    {
      re: /tempo|dinámic|italian|adagio|allegro|andante|presto|legato|staccato|crescendo|diminuendo|forte|término|se llama|nombre de/i,
      weight: 3,
    },
    { re: /pentagrama|clave de sol|clave de fa|compás|silencio|figura/i, weight: 1 },
  ],
  'common-error': [
    {
      re: /error|corregir|evitar|técnica|postura|mano|muñeca|dedo|ejercicio|practicar|ritmo|tempo|tensión/i,
      weight: 2,
    },
    { re: /ejercicio|tarea/i, weight: 1 },
  ],
  'learning-science': [
    {
      re: /práctica|repaso|estudio|hábito|memoria|aprender|sesión|postura|tensión|descanso|meta/i,
      weight: 3,
    },
  ],
  listening: [
    { re: /escuch|audio|partitura|demo|obra|pieza|repertorio|canciones/i, weight: 2 },
  ],
  ephemeris: [
    {
      re: /\b(1[5-9]\d{2}|20\d{2})\b|nació|murió|estren|publicad|aniversario/i,
      weight: 3,
    },
  ],
}

export interface ScoredComplement {
  scores: Record<ComplementType, number>
}

/** Puntúa cada tipo de complemento para una lección. Puro y testeable. */
export function scoreLesson(
  lesson: LessonLike,
  previousTypes: readonly ComplementType[] = [],
): ScoredComplement {
  const text = [
    lesson.titleEs,
    lesson.summaryEs,
    ...(lesson.objectivesEs ?? []),
    ...(lesson.sections ?? []).flatMap((section) => [
      section.titleEs ?? '',
      section.bodyEs ?? '',
      section.kind ?? '',
    ]),
    ...(lesson.skillIds ?? []),
  ].join(' ')

  const scores = Object.fromEntries(
    COMPLEMENT_TYPES.map((type) => [type, 0]),
  ) as Record<ComplementType, number>

  for (const type of COMPLEMENT_TYPES) {
    for (const rule of SIGNALS[type]) {
      if (rule.re.test(text)) scores[type] += rule.weight
    }
  }

  const kinds = new Set((lesson.sections ?? []).map((section) => section.kind))
  if (kinds.has('audio') || kinds.has('score')) scores.listening += 2
  if ((lesson.exerciseIds ?? []).length > 0) scores['common-error'] += 1
  if ((lesson.minutes ?? 8) <= 6) scores['learning-science'] += 1

  // Una efeméride solo gana si la lección nombra una fecha o un hecho datable.
  scores.ephemeris -= 2

  // Novedad sin ruido: el tipo de las dos lecciones anteriores pesa menos.
  const last = previousTypes.at(-1)
  const penultimate = previousTypes.at(-2)
  for (const type of COMPLEMENT_TYPES) {
    if (type === last) scores[type] -= 3
    else if (type === penultimate) scores[type] -= 1.5
  }

  return { scores }
}

/** Elige el tipo con mayor puntaje; empate resuelto por el orden de TYPES. */
export function chooseComplement(
  lesson: LessonLike,
  previousTypes: readonly ComplementType[] = [],
): ComplementType {
  const { scores } = scoreLesson(lesson, previousTypes)
  let best: ComplementType = COMPLEMENT_TYPES[0]
  for (const type of COMPLEMENT_TYPES) {
    if (scores[type] > scores[best]) best = type
  }
  return best
}

function loadLessons(): LessonLike[] {
  return readdirSync(LESSONS_DIR)
    .filter((file) => file.endsWith('.json'))
    .map(
      (file) =>
        JSON.parse(readFileSync(join(LESSONS_DIR, file), 'utf8')) as LessonLike,
    )
    .sort((a, b) =>
      a.moduleId === b.moduleId
        ? a.id.localeCompare(b.id)
        : a.moduleId.localeCompare(b.moduleId),
    )
}

function main() {
  const lessons = loadLessons()
  const byModule = new Map<string, ComplementType[]>()
  const counts = new Map<ComplementType, number>()

  for (const lesson of lessons) {
    const previous = byModule.get(lesson.moduleId) ?? []
    const type = chooseComplement(lesson, previous)
    previous.push(type)
    byModule.set(lesson.moduleId, previous)
    counts.set(type, (counts.get(type) ?? 0) + 1)
    console.log(
      `${lesson.moduleId.padEnd(3)} ${lesson.id.replace('lesson.', '').padEnd(6)} ${type.padEnd(16)} ${lesson.titleEs}`,
    )
  }

  console.log('\nResumen por tipo:')
  for (const [type, count] of counts) console.log(`  ${type.padEnd(16)} ${count}`)
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main()
}
