<script setup>
import { computed, onBeforeUnmount, onMounted, ref, useId } from 'vue'

const props = defineProps({
  etiqueta: { type: String, required: true },
  opciones: { type: Array, required: true },
  modelValue: { type: Array, required: true },
  todos: { type: String, default: 'Todas' },
})
const emit = defineEmits(['update:modelValue'])

const id = useId()
const raiz = ref(null)
const boton = ref(null)
const abierto = ref(false)

const resumen = computed(() => {
  const n = props.modelValue.length
  if (!n) return props.todos
  return n === 1 ? String(props.modelValue[0]) : `${n} opciones`
})

/** Clic: deja solo esa opción (o la quita si ya era la única). Ctrl/Cmd + clic: agrega o quita sin perder las demás. */
const elegir = (opcion, e) => {
  const v = props.modelValue
  const marcada = v.includes(opcion)
  if (e.ctrlKey || e.metaKey) emit('update:modelValue', marcada ? v.filter((x) => x !== opcion) : [...v, opcion])
  else emit('update:modelValue', marcada && v.length === 1 ? [] : [opcion])
}
const cerrarConEscape = () => {
  abierto.value = false
  boton.value.focus()
}
const cerrarFuera = (e) => {
  if (!raiz.value?.contains(e.target)) abierto.value = false
}
onMounted(() => ['pointerdown', 'focusin'].forEach((t) => document.addEventListener(t, cerrarFuera)))
onBeforeUnmount(() => ['pointerdown', 'focusin'].forEach((t) => document.removeEventListener(t, cerrarFuera)))
</script>

<template>
  <div ref="raiz" class="selector" @keydown.esc="abierto && cerrarConEscape()">
    <span :id="`${id}-e`" class="etiqueta">{{ etiqueta }}</span>
    <button
      :id="`${id}-b`" ref="boton" type="button" class="control" :class="{ activo: modelValue.length }"
      :aria-expanded="abierto" :aria-labelledby="`${id}-e ${id}-b`" :title="modelValue.join('\n')"
      @click="abierto = !abierto"
    >
      <span>{{ resumen }}</span>
      <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.6" /></svg>
    </button>
    <div v-if="abierto" class="lista" role="group" :aria-labelledby="`${id}-e`">
      <p class="ayuda">Ctrl + clic para elegir varias</p>
      <button type="button" class="opcion" :aria-pressed="!modelValue.length" @click="emit('update:modelValue', [])">{{ todos }}</button>
      <button
        v-for="o in opciones" :key="o" type="button" class="opcion"
        :aria-pressed="modelValue.includes(o)" @click="elegir(o, $event)"
      >{{ o }}</button>
    </div>
  </div>
</template>

<style scoped>
.selector { position: relative; min-width: 0; }
.etiqueta { display: block; margin-bottom: 4px; font-size: 12.5px; font-weight: 600; }
.control {
  display: flex; align-items: center; justify-content: space-between; gap: 8px;
  width: 100%; height: 36px; padding: 0 10px;
  border: 1px solid #b9bfcd; border-radius: 7px; background: #fff; text-align: left; cursor: pointer;
}
.control:hover { border-color: var(--indigo); }
.control.activo { border-color: var(--indigo); background: #f3f0fa; font-weight: 600; }
.control span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.control svg { flex: none; }
.lista {
  position: absolute; z-index: 20; top: calc(100% + 4px); left: 0;
  width: max-content; min-width: 100%; max-width: min(380px, calc(100vw - 48px)); max-height: 340px; overflow-y: auto;
  padding: 6px; border: 1px solid var(--linea); border-radius: 8px; background: #fff;
  box-shadow: 0 8px 24px rgb(31 27 46 / 0.16);
}
.ayuda { padding: 4px 8px 6px; font-size: 12px; color: var(--tinta-suave); }
.opcion {
  display: block; width: 100%; padding: 6px 8px; border: 0; border-radius: 5px;
  background: none; font-size: 13px; text-align: left; cursor: pointer;
}
.opcion + .opcion { margin-top: 1px; }
.opcion:hover { background: #f1f4f7; }
.opcion[aria-pressed='true'] { background: var(--indigo); color: #fff; font-weight: 600; }
</style>
