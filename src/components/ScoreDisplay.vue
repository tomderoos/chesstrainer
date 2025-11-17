<script setup lang="ts">
interface OpeningSummary {
  id: string
  name: string
  accuracy: number
  attempts: number
}

interface Props {
  totalAttempts: number
  totalCorrect: number
  summaries: OpeningSummary[]
}

defineProps<Props>()
</script>

<template>
  <section class="score">
    <header class="score__header">
      <div>
        <p class="score__eyebrow">Voortgang</p>
        <h3>Dagelijkse score</h3>
      </div>
      <div class="score__totals">
        <div>
          <span class="score__label">Totale pogingen</span>
          <strong>{{ totalAttempts }}</strong>
        </div>
        <div>
          <span class="score__label">Correct</span>
          <strong>{{ totalCorrect }}</strong>
        </div>
      </div>
    </header>

    <ul class="score__list">
      <li v-for="item in summaries" :key="item.id">
        <div>
          <strong>{{ item.name }}</strong>
          <p class="score__meta">{{ item.attempts }} pogingen</p>
        </div>
        <span class="score__accuracy">{{ Math.round(item.accuracy * 100) }}%</span>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.score {
  background: rgba(15, 23, 42, 0.95);
  color: #fff;
  border-radius: 16px;
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.score__header {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  flex-wrap: wrap;
}

.score__eyebrow {
  margin: 0;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  font-size: 0.75rem;
  color: rgba(255, 255, 255, 0.65);
}

.score__totals {
  display: flex;
  gap: 1rem;
}

.score__label {
  display: block;
  font-size: 0.75rem;
  color: rgba(255, 255, 255, 0.7);
}

.score__totals strong {
  font-size: 1.25rem;
}

.score__list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.score__list li {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: rgba(255, 255, 255, 0.08);
  padding: 0.75rem 1rem;
  border-radius: 12px;
}

.score__meta {
  margin: 0.2rem 0 0;
  color: rgba(255, 255, 255, 0.7);
}

.score__accuracy {
  font-size: 1.25rem;
  font-weight: 600;
}
</style>

