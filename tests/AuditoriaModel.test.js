/** Compara el modelo con las cifras de GUIAS2.pbix (corte: III trimestre de 2026). */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { AuditoriaModel, filtrosVacios, nivelDe } from '../src/models/AuditoriaModel.js'

const leer = (ruta) => JSON.parse(readFileSync(new URL(ruta, import.meta.url)))
// Datos congelados del corte, para que la prueba siga valiendo al actualizar el Excel.
const modelo = new AuditoriaModel(leer('./datos-corte-2026-III.json'), {
  anioInicial: 2025, nombresUnificados: {}, periodosRotacion: null,
})
const referencia = leer('./referencia-powerbi.json')

for (const [caso, esperado] of Object.entries(referencia)) {
  test(`coincide con el Power BI: ${caso}`, () => {
    const filtros = filtrosVacios()
    if (caso.startsWith('E:')) filtros.especialidad = [caso.slice(2)]
    else if (caso !== 'todo') filtros.servicio = [caso]

    assert.equal(modelo.guiasVigentes(filtros).length, esperado.guias)
    assert.equal(modelo.totalEspecialidades(filtros), esperado.esp)
    const serie = Object.fromEntries(
      modelo.tendencia(filtros).map((p) => [`${p.anio}-${p.trimestre}`, Number(p.promedio.toFixed(6))]),
    )
    assert.deepEqual(serie, esperado.serie)
    const { salen, entran } = modelo.rotacion(filtros)
    assert.deepEqual([...salen].sort(), [...esperado.salen].sort())
    assert.deepEqual([...entran].sort(), [...esperado.entran].sort())
  })
}

test('el promedio general pondera cada medición y respeta los filtros', () => {
  for (const filtros of [filtrosVacios(), { ...filtrosVacios(), anio: [2026] }]) {
    const serie = modelo.tendencia(filtros)
    const total = serie.reduce((s, p) => s + p.mediciones, 0)
    const esperado = serie.reduce((s, p) => s + p.promedio * p.mediciones, 0) / total
    assert.ok(Math.abs(modelo.promedioGeneral(filtros).valor - esperado) < 1e-9)
  }
  assert.deepEqual(modelo.promedioGeneral({ ...filtrosVacios(), palabra: 'zzzz' }), { valor: null, nivel: null, anios: [] })
})

test('semáforo de la matriz', () => {
  assert.deepEqual([0.55, 0.56, 0.84, 0.85, 0.89, 0.9, null].map(nivelDe),
    ['critico', 'medio', 'medio', 'bueno', 'bueno', 'optimo', null])
})

test('el filtro de año no cambia la evaluación de rotación', () => {
  const con2025 = modelo.rotacion({ ...filtrosVacios(), anio: [2025] })
  assert.deepEqual(con2025.periodos, [{ anio: 2026, trimestre: 'II' }, { anio: 2026, trimestre: 'III' }])
  assert.ok(con2025.salen.length > 0)
})

test('cada filtro limita las opciones de los demás', () => {
  const campos = ['anio', 'servicio', 'especialidad', 'guia']
  for (const campo of campos) {
    for (const valor of modelo.opciones(campo, filtrosVacios())) {
      const filtros = { ...filtrosVacios(), [campo]: [valor] }
      const registros = modelo.registros.filter((r) => r[campo] === valor && r.cumplimiento !== null)
      for (const otro of campos.filter((c) => c !== campo)) {
        assert.deepEqual(new Set(modelo.opciones(otro, filtros)), new Set(registros.map((r) => r[otro])))
      }
    }
  }
})

test('los filtros no ofrecen opciones sin mediciones en los años mostrados', () => {
  const ambulatoria = { ...filtrosVacios(), servicio: ['ATENCIÓN AMBULATORIA'] }
  assert.ok(!modelo.opciones('especialidad', ambulatoria).includes('CARDIOLOGÍA'))
  for (const servicio of modelo.opciones('servicio', filtrosVacios())) {
    const conServicio = { ...filtrosVacios(), servicio: [servicio] }
    for (const campo of ['anio', 'especialidad', 'guia']) {
      for (const valor of modelo.opciones(campo, conServicio)) {
        assert.ok(modelo.tendencia({ ...conServicio, [campo]: [valor] }).length > 0, `${servicio} / ${valor}`)
      }
    }
  }
})

test('la matriz incluye las guías medidas solo en 2025', () => {
  const { anios, filas } = modelo.matriz({ ...filtrosVacios(), guia: ['GPC HIPOTIROIDISMO'] })
  assert.deepEqual(anios, [2025, 2026])
  assert.deepEqual(filas.map((f) => f.guia), ['GPC HIPOTIROIDISMO'])
  assert.deepEqual(filas[0].celdas.map((c) => c.valor !== null), [true, true, false, false, false, false, false, false])
  assert.deepEqual(modelo.matriz(filtrosVacios()).filas.map((f) => f.guia), modelo.opciones('guia', filtrosVacios()))
})

test('al cambiar un filtro se quita lo elegido que ya no coincide', () => {
  const especialidades = modelo.opciones('especialidad', filtrosVacios())
  const servicio = modelo.opciones('servicio', filtrosVacios())[0]
  const validas = modelo.opciones('especialidad', { ...filtrosVacios(), servicio: [servicio] })
  assert.ok(validas.length < especialidades.length)
  const filtros = { ...filtrosVacios(), servicio: [servicio], especialidad: especialidades }
  assert.deepEqual(modelo.depurar(filtros), { ...filtros, especialidad: validas })
  const sinDatos = { ...filtros, palabra: 'zzzz' }
  assert.deepEqual(modelo.depurar(sinDatos), sinDatos)
})

test('la palabra clave ignora tildes y mayúsculas', () => {
  const buscar = (palabra) => modelo.guiasVigentes({ ...filtrosVacios(), palabra }).length
  assert.equal(buscar('neumonía'), buscar('NEUMONIA'))
  assert.ok(buscar('neumonia') > 0)
})
