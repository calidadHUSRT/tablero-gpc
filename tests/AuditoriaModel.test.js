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

test('semáforo de la matriz', () => {
  assert.deepEqual([0.55, 0.56, 0.84, 0.85, 0.89, 0.9, null].map(nivelDe),
    ['critico', 'medio', 'medio', 'bueno', 'bueno', 'optimo', null])
})

test('el filtro de año no cambia la evaluación de rotación', () => {
  const con2025 = modelo.rotacion({ ...filtrosVacios(), anio: [2025] })
  assert.deepEqual(con2025.periodos, [{ anio: 2026, trimestre: 'II' }, { anio: 2026, trimestre: 'III' }])
  assert.ok(con2025.salen.length > 0)
})

test('la palabra clave ignora tildes y mayúsculas', () => {
  const buscar = (palabra) => modelo.guiasVigentes({ ...filtrosVacios(), palabra }).length
  assert.equal(buscar('neumonía'), buscar('NEUMONIA'))
  assert.ok(buscar('neumonia') > 0)
})
