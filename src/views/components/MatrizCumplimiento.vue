<script setup>
defineProps({
  matriz: { type: Object, required: true },
  niveles: { type: Array, required: true },
})
</script>

<template>
  <section class="panel matriz" aria-labelledby="titulo-matriz">
    <header>
      <h2 id="titulo-matriz" class="titulo-panel">Cumplimiento por guía</h2>
      <ul class="leyenda" aria-label="Convenciones">
        <li v-for="n in niveles" :key="n.id"><i :class="n.id"></i>{{ n.rango }}</li>
        <li><i class="sin-dato"></i>Sin medición</li>
      </ul>
    </header>
    <p v-if="!matriz.filas.length" class="vacio">Ninguna guía con estos filtros tiene mediciones en el último año.</p>
    <div v-else class="desplazable" tabindex="0" aria-label="Tabla de cumplimiento por guía y trimestre">
      <table>
        <thead>
          <tr>
            <th rowspan="2" scope="col" class="guia">Nombre de la guía</th>
            <th v-for="a in matriz.anios" :key="a" colspan="4" scope="colgroup" class="anio">{{ a }}</th>
          </tr>
          <tr class="trimestres">
            <template v-for="a in matriz.anios" :key="a">
              <th v-for="t in matriz.trimestres" :key="t" scope="col">{{ t }}</th>
            </template>
          </tr>
        </thead>
        <tbody>
          <tr v-for="f in matriz.filas" :key="f.guia">
            <th scope="row" class="guia">{{ f.guia }}</th>
            <td v-for="c in f.celdas" :key="`${c.anio}${c.trimestre}`" :class="c.nivel ?? 'sin-dato'">
              {{ c.valor === null ? '' : `${Math.round(c.valor * 100)} %` }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>

<style scoped>
.matriz { display: flex; flex-direction: column; overflow: hidden; }
header { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 6px 16px; padding: 10px 14px; }
.leyenda { display: flex; flex-wrap: wrap; gap: 4px 12px; list-style: none; font-size: 12px; color: var(--tinta-suave); }
.leyenda li { display: flex; align-items: center; gap: 5px; }
.leyenda i { width: 12px; height: 12px; border-radius: 3px; border: 1px solid rgb(31 27 46 / 0.2); }
.critico { background: var(--critico); }
.medio { background: var(--medio); }
.bueno { background: var(--bueno); }
.optimo { background: var(--optimo); }
.sin-dato { background: var(--sin-dato); }
.desplazable { flex: 1; min-height: 0; overflow: auto; border-top: 1px solid var(--linea); }
table { width: 100%; border-collapse: separate; border-spacing: 0; font-size: 12.5px; font-variant-numeric: tabular-nums; }
th, td { border-right: 1px solid #fff; border-bottom: 1px solid #fff; padding: 5px 6px; }
td { min-width: 50px; text-align: center; font-weight: 600; white-space: nowrap; }
thead th { position: sticky; top: 0; z-index: 2; height: 26px; background: #dff3f3; color: var(--indigo); font-weight: 700; }
thead .trimestres th { top: 26px; background: #eef8f8; }
thead .guia { z-index: 3; background: #dff3f3; }
.guia { position: sticky; left: 0; z-index: 1; min-width: 190px; text-align: left; }
tbody .guia { background: #fff; border-bottom-color: var(--linea); border-right-color: var(--linea); font-weight: 600; font-size: 12px; line-height: 1.3; }
.vacio { padding: 32px 16px; text-align: center; color: var(--tinta-suave); }
@media (max-width: 1079px) { .desplazable { max-height: 70vh; } }
@media (max-width: 480px) { .guia { min-width: 140px; max-width: 140px; overflow-wrap: anywhere; } }
</style>
