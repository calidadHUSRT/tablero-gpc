<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

const props = defineProps({ puntos: { type: Array, required: true } })

const ALTO = 236
const M = { arriba: 26, derecha: 24, abajo: 44, izquierda: 48 }

const caja = ref(null)
const ancho = ref(800)
const activo = ref(null)
let observador
onMounted(() => {
  observador = new ResizeObserver(([e]) => { ancho.value = Math.max(260, e.contentRect.width) })
  observador.observe(caja.value)
})
onBeforeUnmount(() => observador.disconnect())

const pct = (v) => `${Math.round(v * 100)} %`

/** Escala ajustada a los datos, como en el Power BI, con pasos redondos. */
const escala = computed(() => {
  const valores = props.puntos.map((p) => p.promedio)
  let min = Math.min(...valores)
  let max = Math.max(...valores)
  const paso = [0.02, 0.05, 0.1, 0.2].find((s) => (max - min) / s <= 4) ?? 0.25
  min = Math.max(0, Math.floor((min - paso * 0.3) / paso) * paso)
  max = Math.min(1, Math.ceil((max + paso * 0.1) / paso) * paso)
  if (max - min < paso) min = Math.max(0, max - paso)
  const marcas = []
  for (let v = min; v <= max + 1e-9; v += paso) marcas.push(v)
  return { min, max, marcas }
})

const y = (v) => {
  const { min, max } = escala.value
  return M.arriba + (1 - (v - min) / (max - min)) * (ALTO - M.arriba - M.abajo)
}
const paso = computed(() => (ancho.value - M.izquierda - M.derecha) / Math.max(1, props.puntos.length))
const marcas = computed(() =>
  props.puntos.map((p, i) => ({ ...p, x: M.izquierda + paso.value * (i + 0.5), y: y(p.promedio) })),
)
const linea = computed(() => marcas.value.map((p, i) => `${i ? 'L' : 'M'}${p.x},${p.y}`).join(''))
const salto = computed(() => Math.max(1, Math.ceil(42 / paso.value)))
const conEtiqueta = (i) => (marcas.value.length - 1 - i) % salto.value === 0

/** La etiqueta va debajo cuando el punto es un valle, para no pisar la línea. */
const yEtiqueta = (i) => {
  const m = marcas.value
  const valle = (m[i - 1]?.y ?? Infinity) < m[i].y && (m[i + 1]?.y ?? Infinity) < m[i].y
  return valle && m[i].y + 20 < ALTO - M.abajo ? m[i].y + 20 : m[i].y - 11
}

const anios = computed(() =>
  [...new Set(props.puntos.map((p) => p.anio))].map((anio) => {
    const xs = marcas.value.filter((p) => p.anio === anio).map((p) => p.x)
    return { anio, x: (xs[0] + xs.at(-1)) / 2, inicio: xs[0] - paso.value / 2 }
  }),
)

const seleccionado = computed(() => marcas.value[activo.value] ?? null)
const mover = (e) => {
  const x = e.clientX - e.currentTarget.getBoundingClientRect().left
  activo.value = Math.min(props.puntos.length - 1, Math.max(0, Math.floor((x - M.izquierda) / paso.value)))
}
const teclado = (d) => {
  const n = props.puntos.length
  activo.value = activo.value === null ? n - 1 : Math.min(n - 1, Math.max(0, activo.value + d))
}
</script>

<template>
  <section class="panel grafico" aria-labelledby="titulo-tendencia">
    <h2 id="titulo-tendencia" class="titulo-panel">Porcentaje de cumplimiento promedio por trimestre</h2>
    <div ref="caja" class="lienzo">
      <p v-if="!puntos.length" class="vacio">No hay mediciones con estos filtros.</p>
      <template v-else>
        <svg
          :width="ancho" :height="ALTO" role="img" tabindex="0"
          aria-label="Línea de cumplimiento promedio por trimestre. Usa las flechas para recorrer los puntos."
          @pointermove="mover" @pointerdown="mover" @pointerleave="activo = null" @blur="activo = null"
          @keydown.left.prevent="teclado(-1)" @keydown.right.prevent="teclado(1)"
        >
          <g v-for="m in escala.marcas" :key="m">
            <line :x1="M.izquierda" :x2="ancho - M.derecha" :y1="y(m)" :y2="y(m)" class="rejilla" />
            <text :x="M.izquierda - 8" :y="y(m) + 4" text-anchor="end" class="eje">{{ pct(m) }}</text>
          </g>
          <g v-for="(a, i) in anios" :key="a.anio">
            <line v-if="i" :x1="a.inicio" :x2="a.inicio" :y1="M.arriba" :y2="ALTO - 6" class="corte" />
            <text :x="a.x" :y="ALTO - 8" text-anchor="middle" class="anio">{{ a.anio }}</text>
          </g>
          <line v-if="seleccionado" :x1="seleccionado.x" :x2="seleccionado.x" :y1="M.arriba" :y2="ALTO - M.abajo" class="guia" />
          <path :d="linea" class="serie" />
          <g v-for="(p, i) in marcas" :key="`${p.anio}-${p.trimestre}`">
            <circle :cx="p.x" :cy="p.y" :r="i === activo ? 6.5 : 5" class="punto" />
            <template v-if="conEtiqueta(i)">
              <text :x="p.x" :y="yEtiqueta(i)" text-anchor="middle" class="valor">{{ pct(p.promedio) }}</text>
              <text :x="p.x" :y="ALTO - 26" text-anchor="middle" class="eje">{{ p.trimestre }}</text>
            </template>
          </g>
        </svg>
        <div
          v-if="seleccionado" class="detalle"
          :style="{ left: `${Math.min(ancho - 90, Math.max(90, seleccionado.x))}px`, top: seleccionado.y > 110 ? `${seleccionado.y - 88}px` : `${seleccionado.y + 16}px` }"
        >
          <strong>{{ (seleccionado.promedio * 100).toLocaleString('es-CO', { maximumFractionDigits: 1 }) }} %</strong>
          <span>{{ seleccionado.trimestre }} trimestre de {{ seleccionado.anio }}</span>
          <span>{{ seleccionado.mediciones }} {{ seleccionado.mediciones === 1 ? 'medición' : 'mediciones' }}</span>
        </div>
        <table class="solo-lector">
          <caption>Cumplimiento promedio por trimestre</caption>
          <tr v-for="p in puntos" :key="`${p.anio}-${p.trimestre}`"><th>{{ p.trimestre }} {{ p.anio }}</th><td>{{ pct(p.promedio) }}</td></tr>
        </table>
      </template>
    </div>
  </section>
</template>

<style scoped>
.grafico { padding: 12px 14px 4px; }
.lienzo { position: relative; min-height: 236px; }
svg { display: block; touch-action: pan-y; }
.rejilla { stroke: #e8eaf0; }
.corte { stroke: #c9cedb; }
.guia { stroke: var(--tinta-suave); stroke-dasharray: 3 3; }
.eje { font-size: 12px; fill: var(--tinta-suave); }
.anio { font-size: 13px; font-weight: 700; fill: var(--tinta); }
.valor { font-size: 13px; font-weight: 700; fill: var(--tinta); paint-order: stroke; stroke: #fff; stroke-width: 4px; }
.serie { fill: none; stroke: var(--indigo); stroke-width: 2; stroke-linejoin: round; }
.punto { fill: var(--indigo); stroke: #fff; stroke-width: 2; }
.detalle {
  position: absolute; transform: translateX(-50%); padding: 8px 10px; border-radius: 7px; pointer-events: none;
  background: var(--tinta); color: #fff; font-size: 12px; white-space: nowrap;
}
.detalle strong { display: block; font-size: 15px; }
.detalle span { display: block; }
.vacio { padding: 90px 0; text-align: center; color: var(--tinta-suave); }
</style>
