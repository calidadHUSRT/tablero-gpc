/**
 * MODELO: datos de auditoría y cálculos. No conoce Vue ni la pantalla.
 * Cada método indica la medida DAX del Power BI que reproduce.
 */
import {
  ANIO_INICIAL,
  NIVELES,
  NOMBRES_UNIFICADOS,
  PERIODOS_ROTACION,
  TRIMESTRES,
  UMBRAL_ROTACION,
} from './configuracion.js'

const CAMPOS_LISTA = ['anio', 'servicio', 'especialidad', 'guia']

const orden = new Intl.Collator('es', { numeric: true })
const comparar = (a, b) => orden.compare(String(a), String(b))
const unicos = (lista) => [...new Set(lista)].sort(comparar)
const medido = (r) => r.cumplimiento !== null
const sinTildes = (t) => t.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()
const maximo = (registros) => {
  const valores = registros.filter(medido).map((r) => r.cumplimiento)
  return valores.length ? Math.max(...valores) : null
}

export const filtrosVacios = () => ({ anio: [], servicio: [], especialidad: [], guia: [], palabra: '' })

export function nivelDe(valor) {
  return valor === null ? null : NIVELES.find((n) => valor < n.menorQue).id
}

export class AuditoriaModel {
  constructor(registros, opciones = {}) {
    const {
      anioInicial = ANIO_INICIAL,
      nombresUnificados = NOMBRES_UNIFICADOS,
      periodosRotacion = PERIODOS_ROTACION,
    } = opciones
    this.registros = registros
      .filter((r) => r.anio >= anioInicial)
      .map((r) => ({ ...r, guia: nombresUnificados[r.guia] ?? r.guia }))
    this.ultimoAnio = Math.max(...this.registros.map((r) => r.anio))
    const periodos = this.#periodosMedidos(this.registros)
    this.ultimoPeriodo = periodos.at(-1)
    this.periodosRotacion = periodosRotacion ?? periodos.slice(-2)
  }

  /** Aplica los filtros; `omitir` deja por fuera un campo. */
  filtrar(filtros, omitir = null) {
    const palabra = sinTildes(filtros.palabra.trim())
    return this.registros.filter(
      (r) =>
        CAMPOS_LISTA.every((c) => c === omitir || !filtros[c].length || filtros[c].includes(r[c])) &&
        (!palabra || sinTildes(r.guia).includes(palabra)),
    )
  }

  /**
   * Opciones de un filtro según lo elegido en los demás (segmentadores en cascada).
   * Solo cuentan los registros con medición: los programados sin porcentaje dejarían el tablero vacío.
   */
  opciones(campo, filtros) {
    return unicos([...this.filtrar(filtros, campo).filter(medido).map((r) => r[campo]), ...filtros[campo]])
  }

  /** Quita de cada filtro lo elegido que ya no tiene mediciones con los demás. Si nada coincide, no toca la selección. */
  depurar(filtros) {
    const registros = this.filtrar(filtros).filter(medido)
    if (!registros.length) return { ...filtros }
    const listas = CAMPOS_LISTA.map((c) => [c, filtros[c].filter((v) => registros.some((r) => r[c] === v))])
    return { ...filtros, ...Object.fromEntries(listas) }
  }

  /** DAX: GUIAS. Guías con al menos una medición en el último año. */
  guiasVigentes(filtros) {
    const enContexto = new Set(this.filtrar(filtros).map((r) => r.guia))
    const medidas = this.filtrar(filtros, 'anio').filter((r) => r.anio === this.ultimoAnio && medido(r))
    return unicos(medidas.map((r) => r.guia).filter((g) => enContexto.has(g)))
  }

  /** DAX: ESPECIALIDADES. */
  totalEspecialidades(filtros) {
    return new Set(this.filtrar(filtros).map((r) => r.especialidad)).size
  }

  /** Promedio simple de todas las mediciones según los filtros; null si no hay. No existe en el Power BI. */
  promedioGeneral(filtros) {
    const registros = this.filtrar(filtros).filter(medido)
    const valor = registros.length ? registros.reduce((s, r) => s + r.cumplimiento, 0) / registros.length : null
    return {
      valor,
      nivel: nivelDe(valor),
      anios: unicos(registros.map((r) => r.anio)),
    }
  }

  /** Gráfico de líneas: promedio de % de cumplimiento por año y trimestre. */
  tendencia(filtros) {
    const registros = this.filtrar(filtros).filter(medido)
    return this.#periodosMedidos(registros).map(({ anio, trimestre }) => {
      const valores = registros
        .filter((r) => r.anio === anio && r.trimestre === trimestre)
        .map((r) => r.cumplimiento)
      return {
        anio,
        trimestre,
        promedio: valores.reduce((s, v) => s + v, 0) / valores.length,
        mediciones: valores.length,
      }
    })
  }

  /**
   * DAX: HTML_GPC. Matriz guía × trimestre con semáforo.
   * A diferencia del Power BI, incluye toda guía con mediciones en los años mostrados, no solo las del último año.
   */
  matriz(filtros) {
    const registros = this.filtrar(filtros)
    const anios = unicos(registros.map((r) => r.anio))
    const columnas = anios.flatMap((anio) => TRIMESTRES.map((trimestre) => ({ anio, trimestre })))
    const filas = unicos(registros.filter(medido).map((r) => r.guia)).map((guia) => {
      const propios = registros.filter((r) => r.guia === guia)
      return {
        guia,
        celdas: columnas.map(({ anio, trimestre }) => {
          const valor = maximo(propios.filter((r) => r.anio === anio && r.trimestre === trimestre))
          return { anio, trimestre, valor, nivel: nivelDe(valor) }
        }),
      }
    })
    return { anios, trimestres: TRIMESTRES, filas }
  }

  /**
   * DAX: HTML_Guias_Rotacion (Cumple T2 y T3 2026 / Entran T2 y T3 2026).
   * Solo guías no normativas. Salen: superan el umbral en ambos trimestres.
   * Entran: sin medición en ninguno de los dos, pero medidas ese mismo año.
   */
  rotacion(filtros) {
    const contexto = this.filtrar(filtros)
    const sinAnio = this.filtrar(filtros, 'anio')
    const [anterior, reciente] = this.periodosRotacion
    const salen = []
    const entran = []

    for (const guia of unicos(contexto.map((r) => r.guia))) {
      if (contexto.some((r) => r.guia === guia && r.normativa !== 'NO')) continue
      const propios = sinAnio.filter((r) => r.guia === guia)
      const [a, b] = [anterior, reciente].map((p) =>
        maximo(propios.filter((r) => r.anio === p.anio && r.trimestre === p.trimestre)),
      )
      if (a > UMBRAL_ROTACION && b > UMBRAL_ROTACION) salen.push(guia)
      if (a === null && b === null && propios.some((r) => r.anio === anterior.anio && medido(r))) entran.push(guia)
    }
    return { salen, entran, periodos: this.periodosRotacion }
  }

  #periodosMedidos(registros) {
    const claves = new Set(registros.filter(medido).map((r) => r.anio * 10 + TRIMESTRES.indexOf(r.trimestre)))
    return [...claves]
      .sort((a, b) => a - b)
      .map((c) => ({ anio: Math.floor(c / 10), trimestre: TRIMESTRES[c % 10] }))
  }
}
