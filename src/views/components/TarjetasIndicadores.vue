<script setup>
import iconoGuias from '../../assets/icono-guias.png'
import iconoEspecialidades from '../../assets/icono-especialidades.png'

defineProps({ indicadores: { type: Object, required: true } })

const pct = (v) => (v === null ? '–' : `${(v * 100).toLocaleString('es-CO', { maximumFractionDigits: 1 })} %`)
const rango = (anios) => {
  const seguidos = anios.length > 2 && anios.at(-1) - anios[0] === anios.length - 1
  return seguidos ? `${anios[0]} a ${anios.at(-1)}` : anios.join(', ')
}
</script>

<template>
  <section class="tarjetas" aria-label="Indicadores">
    <div class="panel tarjeta">
      <img :src="iconoGuias" alt="" width="40" height="40" />
      <div>
        <strong>{{ indicadores.guias }}</strong>
        <span>Guías medidas en {{ indicadores.ultimoAnio }}</span>
      </div>
    </div>
    <div class="panel tarjeta">
      <img :src="iconoEspecialidades" alt="" width="40" height="40" />
      <div>
        <strong>{{ indicadores.especialidades }}</strong>
        <span>Especialidades</span>
      </div>
    </div>
    <div class="panel tarjeta ancha">
      <svg viewBox="0 0 40 40" width="40" height="40" aria-hidden="true">
        <circle cx="20" cy="20" r="16" class="pista" />
        <circle
          v-if="indicadores.promedio.valor" cx="20" cy="20" r="16" pathLength="100"
          :style="{ stroke: `var(--${indicadores.promedio.nivel})` }"
          :stroke-dasharray="`${indicadores.promedio.valor * 100} 100`" transform="rotate(-90 20 20)"
        />
      </svg>
      <div>
        <strong>{{ pct(indicadores.promedio.valor) }}</strong>
        <span>Promedio general de cumplimiento {{ rango(indicadores.promedio.anios) }}</span>
      </div>
    </div>
  </section>
</template>

<style scoped>
.tarjetas { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.tarjeta { display: flex; align-items: center; gap: 12px; padding: 12px; }
.ancha { grid-column: 1 / -1; }
circle { fill: none; stroke-width: 7; }
.pista { stroke: var(--linea); }
strong { display: block; font-size: 30px; line-height: 1; font-weight: 750; }
span { display: block; margin-top: 4px; font-size: 12.5px; line-height: 1.2; color: var(--tinta-suave); }
</style>
