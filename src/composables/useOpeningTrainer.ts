import { Chess, type Move as ChessJsMove } from 'chess.js'
import { computed, ref } from 'vue'
import type {
  DifficultyLevel,
  FeedbackState,
  HintPayload,
  Opening,
  OpeningLine,
  PlayerColor,
  TrainerProgress,
} from '../types/chess'

const COLOR_TO_TURN: Record<PlayerColor, 'w' | 'b'> = {
  white: 'w',
  black: 'b',
}

interface AttemptPayload {
  from: string
  to: string
  promotion?: string
}

const defaultStats = (): TrainerProgress => ({})

export function useOpeningTrainer(initialRepertoire: Opening[]) {
  const repertoire = ref<Opening[]>([...initialRepertoire])
  const progress = ref<TrainerProgress>(defaultStats())
  const difficulty = ref<DifficultyLevel>('beginner')
  const orientation = ref<PlayerColor>('white')

  const board = ref(new Chess())
  const activeOpening = ref<Opening | null>(null)
  const activeLine = ref<OpeningLine | null>(null)
  const movePointer = ref(0)
  const feedback = ref<FeedbackState | null>(null)
  const hint = ref<HintPayload | null>(null)

  const correctCounter = ref(0)
  const attemptCounter = ref(0)

  const fen = computed(() => board.value.fen())
  const accuracy = computed(() => (attemptCounter.value ? correctCounter.value / attemptCounter.value : 0))
  const expectedSan = computed(() => activeLine.value?.moves[movePointer.value] ?? null)
  const isLineComplete = computed(
    () => !!activeLine.value && movePointer.value >= (activeLine.value?.moves.length ?? 0),
  )

  const needsPractice = computed(() =>
    Object.entries(progress.value)
      .map(([openingId, stats]) => {
        const opening = repertoire.value.find((item) => item.id === openingId)
        return {
          opening,
          stats,
          score: stats.attempts ? stats.correct / stats.attempts : 0,
        }
      })
      .filter((entry) => entry.opening)
      .filter((entry) => entry.score < 0.7 || entry.stats.attempts < 3),
  )

  const currentSide = computed<PlayerColor>(() => {
    const turn = board.value.turn()
    return turn === 'w' ? 'white' : 'black'
  })

  function bootstrapStats() {
    const snapshot: TrainerProgress = {}
    repertoire.value.forEach((opening) => {
      snapshot[opening.id] = progress.value[opening.id] ?? { attempts: 0, correct: 0, streak: 0 }
    })
    progress.value = snapshot
  }

  bootstrapStats()

function randomOpening(): Opening | null {
  if (!repertoire.value.length) {
    return null
  }
  const index = Math.floor(Math.random() * repertoire.value.length)
  return repertoire.value[index] ?? null
}

function randomLine(opening: Opening): OpeningLine {
  if (!opening.lines.length) {
    throw new Error(`Opening ${opening.name} heeft geen lijnen`)
  }
  const index = Math.floor(Math.random() * opening.lines.length)
  return opening.lines[index]!
}

function autoplayUntilTurn(turn: 'w' | 'b') {
  if (!activeLine.value) return
  while (movePointer.value < activeLine.value.moves.length) {
    if (board.value.turn() === turn) break
    const san = activeLine.value.moves[movePointer.value]
    if (!san) break
    board.value.move(san)
    movePointer.value++
  }
}

function startNewLine(opening?: Opening) {
  const candidate = opening ?? randomOpening()
  if (!candidate) {
    throw new Error('Geen openingen beschikbaar')
  }
  const selectedOpening: Opening = candidate
  activeOpening.value = selectedOpening
  activeLine.value = randomLine(selectedOpening)
  movePointer.value = 0
  board.value = new Chess()
  feedback.value = null
  hint.value = null
  autoplayUntilTurn(COLOR_TO_TURN[selectedOpening.side])
}

  function recordAttempt(correct: boolean) {
    attemptCounter.value += 1
    if (!activeOpening.value) return
    const stats = progress.value[activeOpening.value.id]
    if (!stats) return
    stats.attempts += 1
    if (correct) {
      stats.correct += 1
      stats.streak += 1
      correctCounter.value += 1
    } else {
      stats.streak = 0
    }
  }

function applyExpectedMove() {
  const san = expectedSan.value
  if (!san) return
  board.value.move(san)
  movePointer.value += 1
}

  function applyOpponentReplies() {
    const desiredTurn = COLOR_TO_TURN[currentSide.value]
    autoplayUntilTurn(desiredTurn)
  }

  function handleCorrectMove(chessMove: ChessJsMove) {
    applyExpectedMove()
    feedback.value = {
      squares: [chessMove.from, chessMove.to],
      status: 'correct',
      san: chessMove.san,
      message: 'Precies goed!',
    }
    recordAttempt(true)
    applyOpponentReplies()
    hint.value = null
  }

function handleIncorrectMove(payload?: { san?: string; squares?: string[] }) {
    if (!expectedSan.value) return
    feedback.value = {
    squares: payload?.squares ?? [],
      status: 'incorrect',
      san: difficulty.value === 'beginner' ? expectedSan.value : undefined,
    message: payload?.san ? `Verkeerd: ${payload.san}` : 'Deze zet past niet bij de variant.',
    }
    recordAttempt(false)
  }

  function attemptMove(payload: AttemptPayload) {
    if (!expectedSan.value) {
      return
    }
    const validator = new Chess(board.value.fen())
    const result = validator.move({
      from: payload.from,
      to: payload.to,
      promotion: payload.promotion ?? 'q',
    })

  if (!result) {
    handleIncorrectMove({ squares: [payload.from, payload.to] })
      return
    }

    if (result.san === expectedSan.value) {
      handleCorrectMove(result)
      return
    }

  handleIncorrectMove({ san: result.san, squares: [payload.from, payload.to] })
  }

  function toggleOrientation() {
    orientation.value = orientation.value === 'white' ? 'black' : 'white'
  }

  function setDifficulty(level: DifficultyLevel) {
    difficulty.value = level
    hint.value = null
  }

  function requestHint() {
    const san = expectedSan.value
    if (!san) return
    const helper = new Chess(board.value.fen())
    const move = helper.move(san)
    if (!move) return

    if (difficulty.value === 'advanced') {
      hint.value = { squares: [], text: 'Geen hints op dit niveau.' }
      return
    }

    hint.value = {
      squares: difficulty.value === 'beginner' ? [move.from, move.to] : [move.to],
      san: difficulty.value === 'beginner' ? move.san : undefined,
      text: difficulty.value === 'beginner' ? `Speel ${move.san}` : `Richt je blik op ${move.to}`,
    }
  }

  function setRepertoire(items: Opening[]) {
    repertoire.value = [...items]
    bootstrapStats()
    startNewLine()
  }

  function exportRepertoire() {
    return JSON.stringify(repertoire.value, null, 2)
  }

  return {
    // state
    repertoire,
    boardFen: fen,
    activeOpening,
    activeLine,
    expectedSan,
    isLineComplete,
    orientation,
    difficulty,
    feedback,
    hint,
    accuracy,
    progress,
    needsPractice,
    currentSide,
    attemptCounter,
    correctCounter,
    // controls
    attemptMove,
    startNewLine,
    toggleOrientation,
    setDifficulty,
    requestHint,
    setRepertoire,
    exportRepertoire,
  }
}

