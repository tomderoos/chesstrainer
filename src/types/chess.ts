export type PlayerColor = 'white' | 'black'

export interface MoveDescriptor {
  from: string
  to: string
  san: string
}

export interface OpeningLine {
  id: string
  name: string
  moves: string[]
  description?: string
}

export type DifficultyLevel = 'beginner' | 'intermediate' | 'advanced'

export interface Opening {
  id: string
  name: string
  eco?: string
  side: PlayerColor
  difficulty: DifficultyLevel
  lines: OpeningLine[]
}

export interface TrainerStats {
  attempts: number
  correct: number
  streak: number
}

export interface FeedbackState {
  squares: string[]
  status: 'correct' | 'incorrect'
  san?: string
  message?: string
}

export interface TrainerProgress {
  [openingId: string]: TrainerStats
}

export interface HintPayload {
  squares: string[]
  san?: string
  text?: string
}

