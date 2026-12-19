---
name: Investigación en foros
description: Buscar cómo resuelven un comportamiento, un diseño o un dato apps, librerías y fuentes similares cuando la respuesta no está en nuestro código; usar al estar atascado con interacción de usuario, teclado/atajos, selección, scroll, pentagrama, audio o MIDI, al rediseñar la interfaz, al enriquecer lecciones con curiosidades o efemérides, y antes de inventar una solución ad hoc.
---

# Investigación en foros — Piano Today

Propósito: convertir «no funciona y no sé por qué» en un patrón conocido de otra app o librería, adaptado a nuestro código. **Investiga y reporta**; no cambies código de aplicación salvo que te lo pidan explícitamente.

> Origen: adaptación de la skill `investigacion-foros` de SinNotas. Complementa `estructure` (mapa de archivos), `compatibilidad-midi`, `notas-pentagrama` e `interfaz-moderna`.

## Cuándo usarla

- La misma interacción funciona en una app similar (Synthesia, MuseScore, Flowkey, Skoove, Piano Marvel) y aquí no.
- Llevas dos hipótesis fallidas seguidas y ya mediste el DOM o los eventos MIDI.
- El problema es de convención (selección de compases, atajos de teclado, bucle de práctica, scroll de partitura, resaltado de notas) y no de una librería propia.
- Una dependencia (VexFlow, Tone.js, ts-fsrs, Dexie) se comporta distinto de lo que dice su documentación.
- El encargo es estético («se ve feo / viejo / apretado») y necesitas referencias reales antes de tocar CSS o tokens.
- Hay que enriquecer una lección con curiosidades, efemérides o trucos y no quieres inventar datos ni inflar la lectura.

## Fuentes, en orden

1. **Documentación oficial**: MDN (Web MIDI, Web Audio), especificación MIDI, docs de VexFlow/Tone.js/Dexie/React y el README del proyecto.
2. **Issues/PRs del repo oficial**: el diff suele explicar el *por qué*, no solo el síntoma.
3. **Foros oficiales** del producto o de la librería.
4. **Reddit / blogs / Piano World** como último recurso: contrastar siempre con otra fuente antes de aplicar.

## Método

1. Escribe el comportamiento esperado en una frase con el vocabulario del otro producto (*«Shift+click multi-select», «practice mode waits for the correct note», «falling notes highlight the key»*).
2. Busca en inglés; traduce el síntoma al término canónico del dominio (*note off, velocity, quantization, scroll into view, beam, tie, sustain pedal, hot-plug*).
3. Abre la fuente primaria y extrae **el mecanismo**, no el código: qué evento inicia la acción, qué estado se muta, qué atajo la dispara, qué tolerancia usa.
4. Compara con nuestro símbolo equivalente (`grep -RIn` sobre `src/`, `content/` y `tests/`) y anota la diferencia concreta.
5. Adapta el mecanismo con nuestras convenciones (tokens de diseño, esquemas Zod, `content/*.json`) y sin copiar literalmente código de otra licencia: nuestro código es MIT y el contenido CC BY-SA (skill `material-libre`).
6. Confirma con un test que fallaba antes (`npx vitest run tests/...`) y una captura o medida del DOM. En MIDI usa `tests/helpers/fake-midi.ts`, pero recuerda que un mock demuestra el flujo de UI, **no** la compatibilidad del hardware (skill `compatibilidad-midi`).

Caso típico: VexFlow dibuja un acorde, una ligadura o una barra distinto a MuseScore; el issue del repo oficial explica el parámetro que falta y se adapta la llamada sin reescribir la capa de integración.

## Investigación de diseño (cuando el objetivo es la UI)

Se combina con la skill `interfaz-moderna`: aquí se investiga y se propone; allí se aplica con los tokens del ADR-050 y se verifica con medidas.

1. **Elige 3 referencias**: al menos una app de piano guiado (Synthesia, Flowkey, Simply Piano, Skoove, Piano Marvel, Yousician, Tonica), una referencia de partitura (MuseScore) y una app que te parezca pulida fuera del dominio.
2. **Fuentes de diseño, en orden**: sitio oficial y capturas de App Store/Play Store; ayuda y vídeos oficiales (qué muestra la pantalla, no lo que promete el marketing); reseñas y foros con quejas concretas (*too cluttered, hard to read, dark mode, onboarding*); Dribbble/Mobbin solo como inspiración, nunca como prueba.
3. **Extrae el mecanismo visual**, no la piel: qué domina la pantalla (¿pentagrama, teclado, CTA?), proporción entre ellos, cuántos niveles de jerarquía hay, dónde vive el progreso, cómo se presenta la práctica (esperar nota, bucle, tempo), qué hace el tema oscuro con el pentagrama, cómo son el estado vacío y el onboarding.
4. **Traduce a nuestro sistema**: cada hallazgo se escribe como `patrón observado · app/URL · mecanismo · principio · token o cambio propuesto (ADR-050) · medida de aceptación`. Si no cabe en los tokens, se propone una variable nueva con su rama de tema.
5. **No copies**: capturas y patrones se citan; código, iconos, fuentes o samples ajenos no se pegan (skill `material-libre`). No se salta accesibilidad ni `prefers-reduced-motion` porque otra app lo haga.

La lista de hallazgos entra como entrada del §2 de `interfaz-moderna` (paso de diagnóstico).

## Investigación para contenido pedagógico (curiosidades, efemérides, trucos)

Objetivo: un dato verificable por lección que dé sentido y ganas de seguir, sin alargar la lectura ni inventar historia. La colocación y el formato los manda `lecciones-modulos`; aquí se investiga y se cita.

1. **Fuentes, en orden**: IMSLP y partituras de dominio público; Britannica, Grove/Oxford Music Online, museos, conservatorios y archivos; Wikipedia **solo como índice** (abrir la fuente que cita); libros de teoría con cita bibliográfica; foros de piano solo para «trucos» y siempre contrastados.
2. **Tipos de dato y qué buscar en cada uno**:
   - **Etimología**: origen del término (*piano* = «suave», *forte* = «fuerte»; *adagio* = «a gusto»).
   - **Historia/efeméride**: estreno, publicación, nacimiento o muerte, invención de un objeto (metrónomo, piano moderno).
   - **Truco mnemotécnico**: orden de sostenidos/bemoles, círculo de quintas, numeración de dedos.
   - **Error común**: qué confunde de verdad a un principiante y por qué.
   - **Ciencia del aprendizaje**: práctica espaciada, alterna, recuperación activa.
   - **Escucha**: una obra libre de regalías del repertorio o de dominio público que ilustre el concepto.
3. **Verificación**: cada dato pasa por «Validación de fuentes musicales» (abajo). Sin fuente no se escribe; una efeméride prefiere hechos atemporales o aniversarios redondos porque la lección no conoce el día de hoy; ES y EN con la misma idea y longitud comparables.
4. **Dosificación (Sistema A2)**: una idea por bloque (≤ 3 frases, ≤ 240 caracteres de `bodyEs`), 1 dato por lección, tipo distinto al de las lecciones vecinas, después de un logro o al abrir una pregunta, nunca entre la instrucción y la tarea de teclado. Alterna leer → oír → tocar → responder; el dato no sustituye la práctica.
5. **Salida**: `lección · tipo · dato ES/EN · fuente (URL) · verificación (una/dos fuentes) · dónde va (id de sección) · coste de atención`.

## Validación de fuentes musicales

Antes de incorporar un dato a una lección, ficha o comentario de audio: comprobar que está confirmado. Que «suene bien» o salga en un vídeo no es confirmación.

### Niveles de fuente

| Nivel | Ejemplos | Para qué sirve |
| --- | --- | --- |
| 1. Oficial/primaria | Ediciones críticas (Bärenreiter, Henle, Wiener Urtext), facsímiles de IMSLP, catálogos temáticos (BWV, KV, Hoboken), RISM, archivos y bibliotecas nacionales, sello o web oficial | Fechas, atribuciones, número de catálogo, texto musical |
| 2. Referencia experta | Grove Music Online/Oxford, Britannica, MGG, diccionarios de música, conservatorios, museos, metadatos de grabación oficiales | Biografía, contexto, definición, estreno |
| 3. Divulgación fiable | Wikipedia **solo con la cita abierta**, libros de divulgación con bibliografía, blogs de profesores identificables | Pista inicial; nunca prueba única |
| 4. No fuente | Texto de IA, Reddit/Piano World sin cita, TikTok/YouTube sin crédito, «se dice que», traducción sin original | Inspiración; se verifica antes de escribir |

### Fuente mínima por tipo de afirmación

| Afirmación | Fuente mínima |
| --- | --- |
| Fecha (nacimiento, muerte, estreno, publicación) | Nivel 1 o Grove/RISM; dos fuentes si es efeméride |
| Atribución de obra o número de catálogo | Catálogo temático (BWV, KV, op.) |
| Anécdota o cita de compositor | Grove con cita o fuente primaria (carta, autobiografía) |
| Definición de teoría (acorde, cadencia, escala) | Tratado estándar (Piston, Kostka, Aldwell-Schachter) o Grove |
| Etimología (italiano, alemán, latín) | Diccionario etimológico o de la lengua original (Treccani, OED, Garzanti) |
| Tempo o carácter | Edición de referencia o grabación con sello oficial |
| Truco o mnemotecnia | No es un hecho: se marca como convención pedagógica, sin atribuirlo a un compositor |

### Reglas

1. **Una afirmación, una frase:** escribe primero qué afirmas y luego búscalo.
2. **Regla de dos fuentes** para efemérides, anécdotas y cifras; deben ser independientes (no dos webs que copian a Wikipedia).
3. **Discrepancia:** gana el nivel más alto; si sigue la duda, «según X» o no se pone.
4. **Fecha de consulta:** anótala; las fuentes cambian.
5. **La leyenda también se verifica:** Mozart niño, Beethoven sordo, «Claro de luna» se comprueban igual que el resto y no se presentan como historia si no lo están.
6. **Licencia:** citar y parafrasear; el hecho no es de nadie, el texto sí (skill `material-libre`).

### Registro de verificación

```text
afirmación | fuente(s) + URL | nivel | veredicto | corrección | consultada
```

Veredictos: `confirmado`, `matizado`, `no confirmado`, `falso`. Solo `confirmado` y `matizado` (con la corrección) entran en la lección.

### Banderas rojas

- Fecha redonda sin cita o repetida en webs que se copian entre sí.
- «Se dice que», «cuenta la leyenda», «me lo contó un profesor».
- Nombre popular sin número de catálogo («Sonata Claro de Luna» sin «Op. 27 nº 2»).
- Obra atribuida a un compositor equivocado.
- Una única fuente no oficial para una efeméride.

## Salida

- Patrón encontrado + URL exacta de la fuente.
- Diferencia con nuestra implementación (archivo y símbolo).
- Cambio propuesto y el invariante o test que lo protege.
- Coste de compatibilidad: navegadores, MIDI, audio o contenido afectado.
- Si la fuente era un foro no oficial, marcar la afirmación como *sin verificar* hasta contrastarla.

## Anti-patrones

- Copiar un modelo de datos ajeno sin comprobar cómo se persiste aquí (Dexie: tablas `lessons`, `skills`, `reviews`, `settings`, `sessions`, `profile`).
- Silenciar una alerta de seguridad o de inferencia sin probar que detecta el problema real.
- Cambiar varios archivos a la vez «porque en el foro lo hacen así»: un frente cada vez (checklist de fase).
- Dar por buena una respuesta de IA o de Reddit sin abrir el hilo completo.
- Aplicar un workaround que solo funciona en Chrome sin revisar nuestra matriz de navegadores (`docs/QA-NAVEGADORES.md`).
- Reemplazar VexFlow, Tone.js o Dexie por una receta de foro: la capa propia es de integración, no de render.
- Pegar código GPL (MuseScore) o de licencia desconocida en un proyecto MIT.

## Referencias rápidas

| Qué | Dónde |
| --- | --- |
| Documentación interna | `README.md`, `docs/DECISIONES.md`, `docs/CHECKLIST.md`, `docs/LOG.md` |
| MIDI y navegadores | `docs/DIAGNOSTICO-MIDI.md`, `docs/QA-NAVEGADORES.md`, skill `compatibilidad-midi` |
| Pentagrama, audio y mapa | skills `notas-pentagrama` y `estructure` → `references/Estructure.md` |
| Fuentes musicales | Grove/Oxford, IMSLP, RISM, catálogos temáticos (BWV, KV, Hoboken), ediciones críticas |
| Verificación | `npm run typecheck && npm test`, `npx playwright test --project=chromium`, `git diff --check` |
