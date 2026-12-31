/**
 * CONTROLADOR: guarda los filtros, atiende las acciones de la vista
 * y le entrega los resultados que calcula el modelo.
 */
import { computed, reactive } from 'vue'
import { AuditoriaModel, filtrosVacios } from '../models/AuditoriaModel.js'
import { NIVELES } from '../models/configuracion.js'
import registros from '../models/datos/auditorias.json'

export function useTableroController(modelo = new AuditoriaModel(registros)) {
  const filtros = reactive(filtrosVacios())

  const opciones = computed(() => ({
    anio: modelo.opciones('anio', filtros),
    servicio: modelo.opciones('servicio', filtros),
    especialidad: modelo.opciones('especialidad', filtros),
    guia: modelo.opciones('guia', filtros),
  }))
  const indicadores = computed(() => ({
    guias: modelo.guiasVigentes(filtros).length,
    especialidades: modelo.totalEspecialidades(filtros),
    ultimoAnio: modelo.ultimoAnio,
    promedio: modelo.promedioGeneral(filtros),
  }))
  const tendencia = computed(() => modelo.tendencia(filtros))
  const matriz = computed(() => modelo.matriz(filtros))
  const rotacion = computed(() => modelo.rotacion(filtros))
  const hayFiltros = computed(() => Object.values(filtros).some((v) => v.length > 0))

  const cambiarFiltro = (campo, valor) => {
    filtros[campo] = valor
    // La palabra clave no depura: mientras se escribe, borraría opciones que el usuario sí quiere.
    if (campo !== 'palabra') Object.assign(filtros, modelo.depurar(filtros))
  }
  const limpiarFiltros = () => Object.assign(filtros, filtrosVacios())

  return {
    filtros,
    opciones,
    indicadores,
    tendencia,
    matriz,
    rotacion,
    hayFiltros,
    niveles: NIVELES,
    ultimoPeriodo: modelo.ultimoPeriodo,
    cambiarFiltro,
    limpiarFiltros,
  }
}
