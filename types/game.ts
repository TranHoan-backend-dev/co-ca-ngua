export type PlayerColor = 'RED' | 'BLUE' | 'GREEN' | 'YELLOW';

export type TokenStatus =
    | 'HOME' // In the starting base (waiting to roll 6)
    | 'ACTIVE' // On the board track
    | 'FINISHED' // Completed the track, climbing the steps
    | 'COMPLETED'; // Successfully finished the game (reached the top step)

export interface Token {
    id: string; // e.g. "RED-1"
    color: PlayerColor;
    status: TokenStatus;
    position: number; // 0-55 on the main track
    step: number; // 0 if not in staircase, 1-6 if in staircase
}

export interface Player {
    id: string;
    color: PlayerColor;
    name: string;
    tokens: Token[];
    isHuman: boolean; // For future AI extension
}

export interface GameState {
    currentTurn: PlayerColor;
    diceValue: number | null; // The thrown dice value
    diceRolled: boolean; // Has the current player rolled?
    canMove: boolean; // Can the player select a token to move?
    players: Record<PlayerColor, Player>;
    winner: PlayerColor | null;
    history: string[]; // Log of moves
}

export const COLORS: PlayerColor[] = ['RED', 'BLUE', 'YELLOW', 'GREEN'];
export const BOARD_SIZE = 56;
