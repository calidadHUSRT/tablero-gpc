<script setup>
import iconoGuias from '../../assets/icono-guias.png'
import iconoEspecialidades from '../../assets/icono-especialidades.png'

defineProps({ indicadores: { type: Object, required: true } })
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
  </section>
</template>

<style scoped>
.tarjetas { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.tarjeta { display: flex; align-items: center; gap: 12px; padding: 12px; }
strong { display: block; font-size: 30px; line-height: 1; font-weight: 750; }
span { display: block; margin-top: 4px; font-size: 12.5px; line-height: 1.2; color: var(--tinta-suave); }
</style>
