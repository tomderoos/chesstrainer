<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { FeedbackState, HintPayload, PlayerColor } from '../types/chess'

interface Props {
  fen: string
  orientation: PlayerColor
  currentTurn: PlayerColor
  interactive?: boolean
  feedback: FeedbackState | null
  hint: HintPayload | null
}

const props = defineProps<Props>()

const emit = defineEmits<{
  attempt: [payload: { from: string; to: string }]
}>()

const selectedSquare = ref<string | null>(null)

watch(
  () => props.feedback,
  () => {
    selectedSquare.value = null
  },
)

const pieces: Record<string, string> = {
  p: '♟',
  r: '♜',
  n: '♞',
  b: '♝',
  q: '♛',
  k: '♚',
  P: '♙',
  R: '♖',
  N: '♘',
  B: '♗',
  Q: '♕',
  K: '♔',
}

interface SquareData {
  id: string
  piece: string | null
  dark: boolean
}

function expandFenRow(row: string) {
  const result: (string | null)[] = []
  row.split('').forEach((char) => {
    if (Number.isInteger(Number(char))) {
      const gap = Number(char)
      for (let i = 0; i < gap; i += 1) {
        result.push(null)
      }
    } else {
      result.push(char)
    }
  })
  return result
}

const boardSquares = computed<SquareData[]>(() => {
  const boardPart = props.fen?.split(' ')[0] ?? '8/8/8/8/8/8/8/8'
  const rows = boardPart.split('/')
  const orderedRows = props.orientation === 'white' ? rows : [...rows].reverse()
  const data: SquareData[] = []

  orderedRows.forEach((row, rowIndex) => {
    const expanded = expandFenRow(row)
    const files = props.orientation === 'white' ? 'abcdefgh'.split('') : 'hgfedcba'.split('')
    expanded.forEach((piece, colIndex) => {
      const file = files[colIndex]
      const rank = props.orientation === 'white' ? 8 - rowIndex : rowIndex + 1
      const squareId = `${file}${rank}`
      const dark = (rowIndex + colIndex) % 2 === 1
      data.push({
        id: squareId,
        piece,
        dark,
      })
    })
  })

  return data
})

const feedbackSquares = computed(() => props.feedback?.squares ?? [])
const hintSquares = computed(() => props.hint?.squares ?? [])

function pieceColor(piece: string) {
  return piece === piece.toUpperCase() ? 'white' : 'black'
}

function onSquareClick(square: SquareData) {
  if (!props.interactive) return

  const piece = square.piece
  if (!selectedSquare.value) {
    if (!piece) return
    if (pieceColor(piece) !== props.currentTurn) return
    selectedSquare.value = square.id
    return
  }

  if (selectedSquare.value === square.id) {
    selectedSquare.value = null
    return
  }

  emit('attempt', { from: selectedSquare.value, to: square.id })
  selectedSquare.value = null
}

function classesFor(square: SquareData) {
  return [
    'board__square',
    square.dark ? 'board__square--dark' : 'board__square--light',
    selectedSquare.value === square.id ? 'board__square--selected' : '',
    feedbackSquares.value.includes(square.id) && props.feedback?.status === 'correct'
      ? 'board__square--correct'
      : '',
    feedbackSquares.value.includes(square.id) && props.feedback?.status === 'incorrect'
      ? 'board__square--incorrect'
      : '',
    hintSquares.value.includes(square.id) ? 'board__square--hint' : '',
  ]
}
</script>

<template>
  <div class="board" :class="[`board--${orientation}`]">
    <div class="board__grid">
      <button
        v-for="square in boardSquares"
        :key="square.id"
        type="button"
        :class="classesFor(square)"
        @click="onSquareClick(square)"
        :aria-label="square.id"
      >
        <span v-if="square.piece" class="board__piece" :data-piece="square.piece">
          {{ pieces[square.piece] }}
        </span>
      </button>
    </div>
  </div>
</template>

<style scoped>
.board {
  width: min(480px, 90vw);
  max-width: 560px;
  aspect-ratio: 1 / 1;
  position: relative;
}

.board__grid {
  display: grid;
  grid-template-columns: repeat(8, 1fr);
  grid-template-rows: repeat(8, 1fr);
  width: 100%;
  height: 100%;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 20px 45px rgba(18, 18, 18, 0.2);
}

.board__square {
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: clamp(1.5rem, 3vw, 2.75rem);
  transition: background 150ms ease, transform 150ms ease;
}

.board__square--dark {
  background: #4a6759;
}

.board__square--light {
  background: #f2f5ea;
}

.board__square--selected {
  outline: 3px solid #ffcf56;
  z-index: 1;
}

.board__square--correct {
  animation: correctFlash 600ms ease;
}

.board__square--incorrect {
  animation: incorrectFlash 600ms ease;
}

.board__square--hint {
  box-shadow: inset 0 0 0 3px rgba(72, 149, 239, 0.6);
}

.board__piece {
  pointer-events: none;
}

@keyframes correctFlash {
  0% {
    background: #d4edda;
  }
  100% {
    background: #4a6759;
  }
}

@keyframes incorrectFlash {
  0% {
    background: #f8d7da;
  }
  100% {
    background: #f2f5ea;
  }
}
</style>

