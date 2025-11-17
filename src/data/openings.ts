import type { Opening } from '../types/chess'

export const defaultRepertoire: Opening[] = [
  {
    id: 'italian-game',
    name: 'Italian Game',
    eco: 'C50',
    side: 'white',
    difficulty: 'beginner',
    lines: [
      {
        id: 'giuoco-piano',
        name: 'Giuoco Piano',
        description: 'Classical development aiming for quick central control.',
        moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5', 'c3', 'Nf6', 'd4', 'exd4', 'cxd4', 'Bb4+', 'Nc3', 'Nxe4'],
      },
      {
        id: 'two-knights',
        name: 'Two Knights Defense',
        description: 'Prepare tactics against ...Nc6 and ...Nf6 setups.',
        moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Nf6', 'Ng5', 'd5', 'exd5', 'Na5', 'Bb5+', 'c6', 'dxc6', 'bxc6'],
      },
    ],
  },
  {
    id: 'sicilian-naidorf',
    name: 'Sicilian Defense: Najdorf',
    eco: 'B90',
    side: 'black',
    difficulty: 'intermediate',
    lines: [
      {
        id: 'najdorf-main',
        name: 'Najdorf Main Line',
        description: 'Highlighted by ...a6 preparing ...e5 or ...g6 setups.',
        moves: ['e4', 'c5', 'Nf3', 'd6', 'd4', 'cxd4', 'Nxd4', 'Nf6', 'Nc3', 'a6', 'Bg5', 'e6', 'f4', 'Be7'],
      },
      {
        id: 'scheveningen-structure',
        name: 'Scheveningen Structure',
        moves: ['e4', 'c5', 'Nf3', 'd6', 'd4', 'cxd4', 'Nxd4', 'Nf6', 'Nc3', 'e6', 'Be3', 'a6', 'f3', 'b5'],
      },
    ],
  },
  {
    id: 'queens-gambit',
    name: "Queen's Gambit",
    eco: 'D06',
    side: 'white',
    difficulty: 'beginner',
    lines: [
      {
        id: 'qgd',
        name: 'Classical QGD',
        description: 'Solid central clamp after ...e6.',
        moves: ['d4', 'd5', 'c4', 'e6', 'Nc3', 'Nf6', 'Bg5', 'Be7', 'e3', 'O-O', 'Nf3', 'h6', 'Bh4', 'b6'],
      },
      {
        id: 'qga',
        name: "Queen's Gambit Accepted Trap",
        moves: ['d4', 'd5', 'c4', 'dxc4', 'Nf3', 'Nf6', 'e3', 'c5', 'Bxc4', 'cxd4', 'exd4', 'e6', 'O-O', 'Be7'],
      },
    ],
  },
]

