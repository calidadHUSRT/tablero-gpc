<script setup>
import { computed } from 'vue'

const props = defineProps({ rotacion: { type: Object, required: true } })

const periodo = computed(() => {
  const [a, b] = props.rotacion.periodos
  return a.anio === b.anio
    ? `${a.trimestre} y ${b.trimestre} trimestre de ${b.anio}`
    : `${a.trimestre} trimestre de ${a.anio} y ${b.trimestre} de ${b.anio}`
})
const columnas = computed(() => [
  { id: 'sale', titulo: 'Deben hacer rotación', guias: props.rotacion.salen, icono: '✔', vacio: 'No hay guías que deban hacer rotación' },
  { id: 'entra', titulo: 'Entran de rotación', guias: props.rotacion.entran, icono: '➜', vacio: 'No hay guías que entren a rotación' },
])
</script>

<template>
  <section class="panel rotacion" aria-labelledby="titulo-rotacion">
    <header>
      <h2 id="titulo-rotacion" class="titulo-panel">Rotación de guías</h2>
      <p>{{ periodo }}, sin guías normativas</p>
    </header>
    <div class="columnas">
      <div v-for="c in columnas" :key="c.id" class="columna" :class="c.id">
        <h3>{{ c.titulo }}</h3>
        <strong>{{ c.guias.length }}</strong>
        <ul v-if="c.guias.length" tabindex="0" :aria-label="c.titulo">
          <li v-for="g in c.guias" :key="g"><span aria-hidden="true">{{ c.icono }}</span>{{ g }}</li>
        </ul>
        <p v-else class="vacio">{{ c.vacio }}</p>
      </div>
    </div>
  </section>
</template>

<style scoped>
.rotacion { display: flex; flex-direction: column; overflow: hidden; }
header { padding: 12px 14px 10px; }
header p { font-size: 12.5px; color: var(--tinta-suave); }
.columnas { display: grid; grid-template-columns: 1fr 1fr; flex: 1; min-height: 0; border-top: 1px solid var(--linea); }
.columna { display: flex; flex-direction: column; min-width: 0; min-height: 0; padding: 10px 8px 0; }
.columna + .columna { border-left: 1px solid var(--linea); }
.sale { --color: var(--sale); }
.entra { --color: var(--entra); }
h3 { margin: 0; font-size: 13px; font-weight: 650; text-align: center; }
strong { font-size: 30px; line-height: 1.2; text-align: center; color: var(--color); }
ul { list-style: none; flex: 1; min-height: 0; overflow-y: auto; margin-top: 6px; padding: 2px 2px 8px; }
li { display: flex; gap: 6px; margin-bottom: 5px; padding: 7px 8px; border-radius: 5px; background: #f3f5f8; font-size: 11.5px; line-height: 1.3; overflow-wrap: anywhere; }
li span { color: var(--color); }
.vacio { padding: 14px 6px; text-align: center; font-size: 12.5px; color: var(--tinta-suave); }
@media (max-width: 1079px) { ul { max-height: 320px; } }
</style>
