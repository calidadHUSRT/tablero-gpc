<script setup>
import SelectorMultiple from './SelectorMultiple.vue'

defineProps({
  filtros: { type: Object, required: true },
  opciones: { type: Object, required: true },
  hayFiltros: { type: Boolean, required: true },
})
const emit = defineEmits(['cambiar', 'limpiar'])

const listas = [
  { campo: 'anio', etiqueta: 'Año', todos: 'Todos' },
  { campo: 'servicio', etiqueta: 'Servicio', todos: 'Todos' },
  { campo: 'especialidad', etiqueta: 'Especialidad' },
  { campo: 'guia', etiqueta: 'Nombre de la guía' },
]
</script>

<template>
  <section class="panel filtros" aria-label="Filtros">
    <SelectorMultiple
      v-for="l in listas" :key="l.campo"
      :etiqueta="l.etiqueta" :todos="l.todos" :opciones="opciones[l.campo]" :model-value="filtros[l.campo]"
      @update:model-value="emit('cambiar', l.campo, $event)"
    />
    <label class="palabra">
      <span>Palabra clave</span>
      <input type="search" :value="filtros.palabra" placeholder="Ej.: neumonía" @input="emit('cambiar', 'palabra', $event.target.value)" />
    </label>
    <button type="button" class="limpiar" :disabled="!hayFiltros" @click="emit('limpiar')">Limpiar</button>
  </section>
</template>

<style scoped>
.filtros {
  display: grid; gap: 10px; align-items: end; padding: 10px 12px 12px;
  grid-template-columns: 0.7fr 1.2fr 1.2fr 1.6fr 1.1fr auto;
}
.palabra span { display: block; margin-bottom: 4px; font-size: 12.5px; font-weight: 600; }
.palabra input { width: 100%; height: 36px; padding: 0 10px; border: 1px solid #b9bfcd; border-radius: 7px; background: #fff; }
.palabra input::placeholder { color: #6d6a7d; }
.limpiar { height: 36px; padding: 0 12px; border: 0; border-radius: 7px; background: var(--indigo); color: #fff; font-weight: 600; cursor: pointer; }
.limpiar:disabled { background: #e7e9ef; color: #6d6a7d; cursor: default; }
@media (max-width: 760px) { .filtros { grid-template-columns: 1fr 1fr; } }
</style>
