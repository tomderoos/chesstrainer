<script setup lang="ts">
import { ref } from 'vue'
import type { DifficultyLevel, Opening, OpeningLine, PlayerColor } from '../types/chess'

interface Props {
  currentOpening: Opening | null
  currentLine: OpeningLine | null
  difficulty: DifficultyLevel
  orientation: PlayerColor
  accuracy: number
}

defineProps<Props>()

const emit = defineEmits<{
  (e: 'toggle-orientation'): void
  (e: 'change-difficulty', level: DifficultyLevel): void
  (e: 'hint'): void
  (e: 'next-line'): void
  (e: 'export-repertoire'): void
  (e: 'import-repertoire', file: File): void
}>()

const fileInput = ref<HTMLInputElement | null>(null)

function onDifficultyChange(event: Event) {
  const value = (event.target as HTMLSelectElement).value as DifficultyLevel
  emit('change-difficulty', value)
}

function onFileChange(event: Event) {
  const input = event.target as HTMLInputElement
  const files = input.files
  if (!files || !files.length) return
  const file = files.item(0)
  if (!file) return
  emit('import-repertoire', file)
  input.value = ''
}

function triggerFileDialog() {
  fileInput.value?.click()
}
</script>

<template>
  <section class="panel">
    <div class="panel__header">
      <div>
        <p class="panel__eyebrow">Huidige opening</p>
        <h2 class="panel__title">
          {{ currentOpening?.name ?? 'Geen opening geselecteerd' }}
        </h2>
        <p class="panel__subtitle" v-if="currentLine">
          Lijn: {{ currentLine.name }}
        </p>
      </div>
      <div class="panel__tags">
        <span class="pill">
          Spel:
          {{ (currentOpening?.side ?? 'white') === 'black' ? 'Zwart' : 'Wit' }}
        </span>
        <span class="pill">Acc.: {{ Math.round(accuracy * 100) }}%</span>
      </div>
    </div>

    <div class="panel__controls">
      <label class="control">
        Moeilijkheid
        <select :value="difficulty" @change="onDifficultyChange">
          <option value="beginner">Beginner</option>
          <option value="intermediate">Gevorderd</option>
          <option value="advanced">Expert</option>
        </select>
      </label>

      <button type="button" @click="emit('toggle-orientation')">
        Bord draaien ({{ orientation === 'white' ? 'wit onder' : 'zwart onder' }})
      </button>

      <button type="button" class="button--ghost" @click="emit('hint')">
        Hint
      </button>

      <button type="button" class="button--ghost" @click="emit('next-line')">
        Nieuwe lijn
      </button>
    </div>

    <div class="panel__footer">
      <div class="io-actions">
        <button type="button" class="button--ghost" @click="emit('export-repertoire')">
          Exporteer repertoire
        </button>
        <button type="button" class="button--ghost" @click="triggerFileDialog">
          Importeer repertoire
        </button>
        <input
          ref="fileInput"
          type="file"
          accept="application/json"
          class="visually-hidden"
          @change="onFileChange"
        />
      </div>
    </div>
  </section>
</template>

<style scoped>
.panel {
  background: rgba(255, 255, 255, 0.9);
  border-radius: 16px;
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
  box-shadow: 0 20px 45px rgba(18, 18, 18, 0.12);
}

.panel__header {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  flex-wrap: wrap;
}

.panel__eyebrow {
  font-size: 0.8rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #7c7f87;
  margin: 0 0 0.25rem;
}

.panel__title {
  margin: 0;
  font-size: 1.45rem;
}

.panel__subtitle {
  margin: 0.25rem 0 0;
  color: #4b5563;
}

.panel__tags {
  display: flex;
  gap: 0.5rem;
  align-items: flex-start;
}

.pill {
  background: #eef2ff;
  color: #3730a3;
  border-radius: 999px;
  padding: 0.25rem 0.75rem;
  font-size: 0.85rem;
}

.panel__controls {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 0.75rem;
}

.control {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  font-size: 0.95rem;
  color: #111827;
}

.control select {
  border-radius: 10px;
  border: 1px solid #d1d5db;
  padding: 0.6rem 0.75rem;
  font-size: 1rem;
}

.panel button {
  padding: 0.75rem 1rem;
  border-radius: 10px;
  border: none;
  background: #111827;
  color: #fff;
  font-weight: 600;
  transition: transform 120ms ease, box-shadow 120ms ease;
}

.panel button:hover {
  transform: translateY(-1px);
  box-shadow: 0 6px 18px rgba(15, 23, 42, 0.2);
}

.button--ghost {
  background: transparent;
  color: #111827;
  border: 1px solid #d1d5db;
}

.panel__footer {
  border-top: 1px solid #f1f5f9;
  padding-top: 1rem;
}

.io-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
}

.visually-hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  border: 0;
}

@media (max-width: 720px) {
  .panel {
    padding: 1rem;
  }
}
</style>

