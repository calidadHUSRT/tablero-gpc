/**
 * Convierte la hoja "Tabla1" del Excel de control de tendencias en el JSON que usa el tablero.
 * Uso:  npm run datos -- "C:\ruta\CONTROL TENDENCIAS GPC AUDITADAS DESDE 2016.xlsx"
 */
import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import leerExcel from 'read-excel-file/node'

const HOJA = 'Tabla1'
const DESTINO = fileURLToPath(new URL('../src/models/datos/auditorias.json', import.meta.url))
const COLUMNAS = {
  servicio: 'SERVICIO',
  especialidad: 'ESPECIALIDAD',
  codigo: 'CÓDIGO DARUMA',
  guia: 'NOMBRE DE LA GUÍA',
  anio: 'AÑO',
  trimestre: 'TRIMESTRE',
  cumplimiento: '% CUMPLIMIENTO',
  normativa: 'Columna1',
}

const salir = (mensaje) => {
  console.error(`\n✖ ${mensaje}\n`)
  process.exit(1)
}

const ruta = process.argv[2]
if (!ruta) salir('Falta la ruta del Excel. Ejemplo: npm run datos -- "C:\\Descargas\\archivo.xlsx"')

const hojas = await leerExcel(ruta).catch((e) => salir(`No se pudo leer el Excel: ${e.message}`))
const hoja = hojas.find((h) => h.sheet === HOJA)
if (!hoja) salir(`El Excel no tiene la hoja "${HOJA}". Hojas: ${hojas.map((h) => h.sheet).join(', ')}`)

const [encabezado, ...filas] = hoja.data
const titulos = encabezado.map((t) => String(t ?? '').trim())
const indice = {}
for (const [campo, titulo] of Object.entries(COLUMNAS)) {
  indice[campo] = titulos.indexOf(titulo)
  if (indice[campo] < 0) salir(`No se encontró la columna "${titulo}" en la hoja ${HOJA}.`)
}

const texto = (v) => String(v ?? '').replace(/\s+/g, ' ').trim()
const errores = []
const registros = []

filas.forEach((fila, i) => {
  const v = (campo) => fila[indice[campo]]
  if (!texto(v('guia'))) return
  const bruto = v('cumplimiento')
  const vacio = bruto === null || bruto === undefined || texto(bruto) === ''
  const registro = {
    servicio: texto(v('servicio')),
    especialidad: texto(v('especialidad')),
    codigo: texto(v('codigo')),
    guia: texto(v('guia')),
    anio: Number(v('anio')),
    trimestre: texto(v('trimestre')).toUpperCase(),
    cumplimiento: vacio ? null : Number(bruto),
    normativa: texto(v('normativa')).toUpperCase(),
  }
  const n = i + 2
  if (!Number.isInteger(registro.anio)) errores.push(`Fila ${n}: año no válido (${v('anio')})`)
  if (!['I', 'II', 'III', 'IV'].includes(registro.trimestre)) errores.push(`Fila ${n}: trimestre no válido (${v('trimestre')})`)
  if (!vacio && !(registro.cumplimiento >= 0 && registro.cumplimiento <= 1)) errores.push(`Fila ${n}: % de cumplimiento fuera de 0–100 % (${bruto})`)
  registros.push(registro)
})

if (errores.length) salir(`Corrige estos datos en el Excel:\n  - ${errores.join('\n  - ')}`)
if (!registros.length) salir(`La hoja ${HOJA} no tiene registros.`)

writeFileSync(DESTINO, `[\n${registros.map((r) => JSON.stringify(r)).join(',\n')}\n]\n`)
const medidos = registros.filter((r) => r.cumplimiento !== null).length
console.log(`✔ ${registros.length} registros (${medidos} con medición) guardados en src/models/datos/auditorias.json`)
