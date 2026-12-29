/** Reglas de negocio del tablero. Es el único archivo que hay que tocar para ajustarlas. */

export const TRIMESTRES = ['I', 'II', 'III', 'IV']

/** Primer año que se muestra (el Power BI filtra 2025 y 2026; el JSON trae datos desde 2016). */
export const ANIO_INICIAL = 2025

/** Una guía sale a rotación si supera este valor en los dos trimestres evaluados. */
export const UMBRAL_ROTACION = 0.9

/**
 * Los dos trimestres que se evalúan para la rotación.
 * null = automático: los dos últimos trimestres con mediciones.
 * Para fijarlos: [{ anio: 2026, trimestre: 'II' }, { anio: 2026, trimestre: 'III' }]
 */
export const PERIODOS_ROTACION = null

/** Semáforo de la matriz: aplica el primer nivel cuyo límite sea mayor que el valor. */
export const NIVELES = [
  { id: 'critico', menorQue: 0.551, rango: '55 % o menos' },
  { id: 'medio', menorQue: 0.849, rango: '56 a 84 %' },
  { id: 'bueno', menorQue: 0.899, rango: '85 a 89 %' },
  { id: 'optimo', menorQue: Infinity, rango: '90 % o más' },
]

/**
 * Une guías que cambiaron de nombre, para que conserven su historia. Vacío = igual que el Power BI.
 * Ejemplo:
 *   'GPC NEUMONIA': 'GPC NEUMONIA PEDIATRIA',
 *   'GPC CEFALEA ADULTO': 'GPC CEFALEA - MIGRAÑA ADULTO',
 */
export const NOMBRES_UNIFICADOS = {}
