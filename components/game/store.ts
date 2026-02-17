import { create } from 'zustand';
import { GameState, PlayerColor, COLORS, Token, TokenStatus } from '../../types/game';

// Helper: Get next turn
const getNextTurn = (current: PlayerColor): PlayerColor => {
    const idx = COLORS.indexOf(current);
    return COLORS[(idx + 1) % COLORS.length];
};

export const BOARD_SIZE = 52;
// Start positions for each color on the main track (0-51)
const START_POSITIONS: Record<PlayerColor, number> = {
    RED: 0,
    BLUE: 13,
    YELLOW: 26,
    GREEN: 39,
};

// The position just before entering home column
const END_TACK_POSITIONS: Record<PlayerColor, number> = {
    RED: 51,
    BLUE: 12,
    YELLOW: 25,
    GREEN: 38,
};

interface GameStore extends GameState {
    rollDice: () => void;
    moveToken: (tokenId: string) => void;
    resetGame: () => void;
    skipTurn: () => void;
}

const INITIAL_PLAYERS = COLORS.reduce((acc, color) => {
    acc[color] = {
        id: color,
        color,
        name: `${color} Player`,
        isHuman: true,
        tokens: Array.from({ length: 4 }).map((_, i) => ({
            id: `${color}-${i}`,
            color,
            status: 'HOME' as TokenStatus,
            position: -1, // -1 means in base
            step: 0, // 0 means not in staircase
        })),
    };
    return acc;
}, {} as Record<PlayerColor, any>);

export const useGameStore = create<GameStore>((set, get) => ({
    currentTurn: 'RED',
    diceValue: null,
    diceRolled: false,
    canMove: false,
    players: INITIAL_PLAYERS,
    winner: null,
    history: [],

    resetGame: () => set({
        currentTurn: 'RED',
        diceValue: null,
        diceRolled: false,
        canMove: false,
        players: INITIAL_PLAYERS,
        winner: null,
        history: [],
    }),

    skipTurn: () => {
        const { currentTurn, history } = get();
        set({
            diceRolled: false,
            diceValue: null,
            canMove: false,
            currentTurn: getNextTurn(currentTurn),
            history: [...history, `${currentTurn} skipped turn`]
        });
    },

    rollDice: () => {
        const { diceRolled, currentTurn, players } = get();
        if (diceRolled) return;

        // Logic: 1 die
        const roll = Math.floor(Math.random() * 6) + 1;

        // Check if player has valid moves
        const player = players[currentTurn];
        const hasValidMoves = player.tokens.some(t => {
            // 1. If in HOME, need 6 to exit.
            if (t.status === 'HOME') return roll === 6;
            // 2. If ACTIVE, always valid
            if (t.status === 'ACTIVE') return true;
            // 3. If FINISHED (staircase), valid if step + roll <= 6? Or step + 1?
            // Simplified: can move if not at top. 
            if (t.status === 'FINISHED') return t.step < 6;
            return false;
        });

        set({
            diceValue: roll,
            diceRolled: true,
            canMove: hasValidMoves,
            history: [...get().history, `${currentTurn} rolled ${roll}`]
        });
    },

    moveToken: (tokenId: string) => {
        const { diceValue, currentTurn, players, winner, history, resetGame } = get();
        if (!diceValue) return;

        const player = players[currentTurn];
        const tokenIndex = player.tokens.findIndex(t => t.id === tokenId);
        if (tokenIndex === -1) return;
        const token = player.tokens[tokenIndex];

        let newStatus = token.status;
        let newPosition = token.position;
        let newStep = token.step;

        // 1. START LOGIC
        if (token.status === 'HOME') {
            if (diceValue === 6) {
                newStatus = 'ACTIVE';
                newPosition = START_POSITIONS[currentTurn];
            } else {
                return;
            }
        }
        // 2. ACTIVE LOGIC
        else if (token.status === 'ACTIVE') {
            const endPos = END_TACK_POSITIONS[currentTurn];

            // Calculate distance to gate
            let distToGate = -1;
            if (currentTurn === 'RED') { // 0 -> 51
                distToGate = endPos - token.position;
            } else if (currentTurn === 'BLUE') { // 13 -> 51 -> 0 -> 12
                // If pos <= 12, simple diff. If pos >= 13, wrap logic
                if (token.position <= 12) distToGate = 12 - token.position;
                else distToGate = (12 + BOARD_SIZE) - token.position;
            } else if (currentTurn === 'YELLOW') { // 26 -> 51 -> 0 -> 25
                if (token.position <= 25) distToGate = 25 - token.position;
                else distToGate = (25 + BOARD_SIZE) - token.position;
            } else if (currentTurn === 'GREEN') { // 39 -> 51 -> 0 -> 38
                if (token.position <= 38) distToGate = 38 - token.position;
                else distToGate = (38 + BOARD_SIZE) - token.position;
            }

            // A. Move on Track
            if (diceValue <= distToGate) {
                newPosition = (token.position + diceValue) % BOARD_SIZE;
            }
            // B. Enter Home / Finished State
            else {
                const excess = diceValue - distToGate;
                // excess = 1 -> Step 1 (Gate), excess = 2 -> Step 2...
                if (excess <= 6) {
                    newStatus = 'FINISHED';
                    newStep = excess;
                    newPosition = -1; // Clear track pos
                } else {
                    return; // Overshoot steps, invalid move? Or bounce? Standard: Blocked.
                }
            }
        }
        else if (token.status === 'FINISHED') {
            // ... (Keep existing stair climbing logic)
            if (newStep + diceValue <= 6) {
                // Option B: Move exactly by dice? Usually "Climb step by step" or "Dice matches step"?
                // User "based on dice roll... into home and into finish line"
                // Let's allow moving UP.
                newStep += diceValue;
            } else {
                return;
            }
        }

        // 3. UPDATE STATE
        // Check collisions (Eating)
        const opponentColor = COLORS.find(c => c !== currentTurn);
        let eaten = false;

        const newPlayers = { ...players };

        // Check collision only if ACTIVE
        if (newStatus === 'ACTIVE') {
            COLORS.forEach(c => {
                if (c === currentTurn) return;
                const opp = newPlayers[c];
                opp.tokens.forEach(t => {
                    if (t.status === 'ACTIVE' && t.position === newPosition) {
                        // EAT!
                        t.status = 'HOME';
                        t.position = -1;
                        eaten = true;
                        history.push(`${currentTurn} kicked ${t.id}!`);
                    }
                });
            });
        }

        // Check entry to Home Base from Active
        // If we land exactly on start of home path? Or pass it?
        // Let's use simple logic: If passed `END_TACK_POSITIONS[color]`, enter `FINISHED` status.
        // This requires precise math. For MVP, ignore for a moment, let them loop.
        // Actually, let's implement the entry:
        // If current pos is close to end tack?

        newPlayers[currentTurn].tokens[tokenIndex] = {
            ...token,
            status: newStatus,
            position: newPosition,
            step: newStep
        };

        set({ players: newPlayers });

        // 4. NEXT TURN
        if (diceValue === 6) {
            set({ diceRolled: false, canMove: false, history: [...history, 'Rolled 6! Roll again.'] });
        } else {
            set({
                diceRolled: false,
                diceValue: null,
                canMove: false,
                currentTurn: getNextTurn(currentTurn)
            });
        }
    }
}));
