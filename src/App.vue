<script setup lang="ts">
import { computed, onMounted } from 'vue'
import Board from './components/Board.vue'
import MoveInput from './components/MoveInput.vue'
import ScoreDisplay from './components/ScoreDisplay.vue'
import { useOpeningTrainer } from './composables/useOpeningTrainer'
import { defaultRepertoire } from './data/openings'
import type { DifficultyLevel, Opening } from './types/chess'

const trainer = useOpeningTrainer(defaultRepertoire)

const {
  boardFen,
  activeOpening,
  activeLine,
  orientation,
  difficulty,
  feedback,
  hint,
  accuracy,
  needsPractice,
  attemptMove,
  startNewLine,
  toggleOrientation,
  setDifficulty,
  requestHint,
  exportRepertoire,
  setRepertoire,
  repertoire,
  progress,
  currentSide,
  attemptCounter,
  correctCounter,
  isLineComplete,
} = trainer

const openingSummaries = computed(() =>
  repertoire.value.map((opening) => {
    const stats = progress.value[opening.id] ?? { attempts: 0, correct: 0 }
    return {
      id: opening.id,
      name: opening.name,
      attempts: stats.attempts,
      accuracy: stats.attempts ? stats.correct / stats.attempts : 0,
    }
  }),
)

const practiceList = computed(() =>
  needsPractice.value
    .map((entry) => ({
      id: entry.opening!.id,
      name: entry.opening!.name,
      score: entry.score,
      attempts: entry.stats.attempts,
    }))
    .slice(0, 4),
)

function handleDifficulty(level: DifficultyLevel) {
  setDifficulty(level)
}

function handleHint() {
  requestHint()
}

function handleExport() {
  const payload = exportRepertoire()
  const blob = new Blob([payload], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = 'repertoire.json'
  link.click()
  URL.revokeObjectURL(url)
}

async function handleImport(file: File) {
  const text = await file.text()
  const parsed = JSON.parse(text) as Opening[]
  setRepertoire(parsed)
}

onMounted(() => {
  startNewLine()
})
</script>

<template>
  <main class="layout">
    <header class="hero">
      <div>
        <p class="hero__eyebrow">Chess Trainer</p>
        <h1>Leer je openings sneller</h1>
        <p class="hero__body">
          Train je repertoire met realtime feedback, hints op maat en een scorebord dat laat zien
          welke varianten extra aandacht vragen.
        </p>
      </div>
    </header>

    <section class="workspace">
      <div class="workspace__board">
        <Board
          :fen="boardFen"
          :orientation="orientation"
          :feedback="feedback"
          :hint="hint"
          :current-turn="currentSide"
          interactive
          @attempt="attemptMove"
        />

        <div class="status-panel">
          <p v-if="feedback?.status === 'correct'" class="status-panel__message status-panel__message--correct">
            {{ feedback?.message }}
          </p>
          <p v-else-if="feedback" class="status-panel__message status-panel__message--incorrect">
            {{ feedback?.message }}
            <span v-if="feedback?.san"> · Verwacht: {{ feedback?.san }}</span>
          </p>
          <p v-else-if="!isLineComplete" class="status-panel__message">
            Speel de volgende zet voor {{ activeOpening?.side === 'black' ? 'zwart' : 'wit' }}.
          </p>
          <p v-else class="status-panel__message">
            Lijn voltooid! Kies een nieuwe oefening.
          </p>

          <button type="button" class="status-panel__next" @click="() => startNewLine()">
            Volgende oefening
          </button>
        </div>
      </div>

      <MoveInput
        :current-opening="activeOpening"
        :current-line="activeLine"
        :difficulty="difficulty"
        :orientation="orientation"
        :accuracy="accuracy"
        @toggle-orientation="toggleOrientation"
        @change-difficulty="handleDifficulty"
        @hint="handleHint"
        @next-line="startNewLine"
        @export-repertoire="handleExport"
        @import-repertoire="handleImport"
      />
    </section>

    <section class="bottom">
      <ScoreDisplay
        :total-attempts="attemptCounter"
        :total-correct="correctCounter"
        :summaries="openingSummaries"
      />

      <article class="practice" v-if="practiceList.length">
        <h3>Focuslijst</h3>
        <p>Deze varianten verdienen extra aandacht:</p>
        <ul>
          <li v-for="item in practiceList" :key="item.id">
            <span>{{ item.name }}</span>
            <span>{{ Math.round(item.score * 100) }}% · {{ item.attempts }}x</span>
          </li>
        </ul>
      </article>
    </section>
  </main>
</template>
