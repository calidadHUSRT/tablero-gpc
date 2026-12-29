<script setup>
/** VISTA principal: distribuye los componentes y los conecta con el controlador. */
import { useTableroController } from '../controllers/useTableroController.js'
import logo from '../assets/logo-gpc.png'
import BarraFiltros from './components/BarraFiltros.vue'
import TarjetasIndicadores from './components/TarjetasIndicadores.vue'
import ListaRotacion from './components/ListaRotacion.vue'
import GraficoTendencia from './components/GraficoTendencia.vue'
import MatrizCumplimiento from './components/MatrizCumplimiento.vue'

const {
  filtros, opciones, indicadores, tendencia, matriz, rotacion,
  hayFiltros, niveles, ultimoPeriodo, cambiarFiltro, limpiarFiltros,
} = useTableroController()
</script>

<template>
  <main class="tablero">
    <div class="lateral">
      <header class="encabezado">
        <img :src="logo" alt="Programa de Guías de Práctica Clínica, E.S.E. Hospital Universitario San Rafael de Tunja" width="112" height="112" />
        <div>
          <h1>Cumplimiento de Guías de Práctica Clínica</h1>
          <p>Datos hasta el {{ ultimoPeriodo.trimestre }} trimestre de {{ ultimoPeriodo.anio }}</p>
        </div>
      </header>
      <TarjetasIndicadores :indicadores="indicadores" />
      <ListaRotacion class="crece" :rotacion="rotacion" />
    </div>

    <div class="principal">
      <BarraFiltros
        :filtros="filtros"
        :opciones="opciones"
        :hay-filtros="hayFiltros"
        @cambiar="cambiarFiltro"
        @limpiar="limpiarFiltros"
      />
      <GraficoTendencia :puntos="tendencia" />
      <MatrizCumplimiento class="crece" :matriz="matriz" :niveles="niveles" />
    </div>
  </main>
</template>

<style scoped>
.tablero {
  display: grid;
  gap: 12px;
  padding: 12px;
  max-width: 1920px;
  margin: 0 auto;
}
.lateral, .principal { display: flex; flex-direction: column; gap: 12px; min-width: 0; min-height: 0; }
.encabezado { display: flex; align-items: center; gap: 14px; }
.encabezado img { flex: none; }
h1 { font-size: 21px; line-height: 1.15; font-weight: 750; color: var(--indigo); text-wrap: balance; }
.encabezado p { margin-top: 6px; font-size: 13px; color: var(--tinta-suave); }

@media (min-width: 1080px) {
  .tablero { grid-template-columns: minmax(360px, 30%) minmax(0, 1fr); height: 100vh; min-height: 660px; }
  .crece { flex: 1; }
}
@media (max-width: 480px) {
  .encabezado img { width: 84px; height: 84px; }
  h1 { font-size: 18px; }
}
</style>
