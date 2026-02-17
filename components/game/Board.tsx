'use client';
import { PlayerColor, Token, COLORS } from '../../types/game';
import { clsx } from 'clsx';
import { Piece } from './Piece';
import { useMemo } from 'react';
import { useGameStore } from './store';

const GRID_SIZE = 15;

const THEME = {
    RED: { base: 'bg-[#B74A4A]', path: 'bg-red-200' },
    BLUE: { base: 'bg-[#4A7BB7]', path: 'bg-blue-200' },
    GREEN: { base: 'bg-[#7A9E7E]', path: 'bg-green-200' },
    YELLOW: { base: 'bg-[#D6A46F]', path: 'bg-yellow-200' },
    TRACK: 'bg-[#EDE0C4]',
};

// Extract BaseOverlay
const BaseOverlay = ({
    color,
    startX,
    startY,
}: {
    color: PlayerColor,
    startX: number,
    startY: number,
}) => {
    const { players, currentTurn, moveToken, diceValue } = useGameStore();
    const player = players[color];
    const canDeploy = currentTurn === color && diceValue === 6;

    return (
        <div
            className={clsx(
                "absolute border-8 border-neo-wood-dark shadow-inner p-4 flex flex-col items-center justify-center",
                THEME[color].base
            )}
            style={{
                left: `calc((${startX} * 100%) / 15)`,
                top: `calc((${startY} * 100%) / 15)`,
                width: `calc((6 * 100%) / 15)`,
                height: `calc((6 * 100%) / 15)`,
            }}
        >
            {/* 4 Rings Layout */}
            <div className="w-full h-full grid grid-cols-2 gap-4 relative">
                {/* Center Ring Graphic */}
                <div className="absolute inset-0 m-auto w-16 h-16 rounded-full border-4 border-white/20 opacity-50 pointer-events-none" />

                {/* Token Slots */}
                {player.tokens.map((token: Token) => (
                    <div key={token.id} className="relative flex items-center justify-center">
                        {/* Ring Marker */}
                        <div className="absolute w-12 h-12 rounded-full border-4 border-white/30" />

                        {/* Actual Token */}
                        {token.status === 'HOME' && (
                            <div className="z-10">
                                <Piece
                                    color={color}
                                    size={36}
                                    active={canDeploy}
                                    onClick={() => canDeploy && moveToken(token.id)}
                                    className={canDeploy ? "cursor-pointer hover:scale-110 drop-shadow-2xl" : "opacity-80 grayscale-[0.3]"}
                                />
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
};

export const Board = () => {
    const { players, currentTurn, moveToken, canMove, diceValue } = useGameStore();

    const pathMap = useMemo(() => {
        const path: { x: number, y: number }[] = [];

        // 1. Red Leg (Bottom) & Bottom Left
        for (let y = 14; y >= 9; y--) path.push({ x: 6, y }); // 0-5: (6,14)..(6,9)
        for (let x = 5; x >= 0; x--) path.push({ x, y: 8 });  // 6-11: (5,8)..(0,8)
        path.push({ x: 0, y: 7 });                            // 12: (0,7)

        // 2. Blue Leg (Top Left) & Top
        for (let x = 0; x <= 5; x++) path.push({ x, y: 6 });  // 13-18: (0,6)..(5,6) -> Blue Start at 13
        for (let y = 5; y >= 0; y--) path.push({ x: 6, y });  // 19-24: (6,5)..(6,0)
        path.push({ x: 7, y: 0 });                            // 25: (7,0)

        // 3. Yellow Leg (Top Right) & Right
        for (let y = 0; y <= 5; y++) path.push({ x: 8, y });  // 26-31: (8,0)..(8,5) -> Yellow Start at 26
        for (let x = 9; x <= 14; x++) path.push({ x, y: 6 }); // 32-37: (9,6)..(14,6)
        path.push({ x: 14, y: 7 });                           // 38: (14,7)

        // 4. Green Leg (Bottom Right) & Bottom
        for (let x = 14; x >= 9; x--) path.push({ x, y: 8 }); // 39-44: (14,8)..(9,8) -> Green Start at 39
        for (let y = 9; y <= 14; y++) path.push({ x: 8, y }); // 45-50: (8,9)..(8,14)
        path.push({ x: 7, y: 14 });                           // 51: (7,14)

        return path;
    }, []);

    const getCellType = (x: number, y: number) => {
        if (x < 6 && y < 6) return { type: 'BASE', color: 'BLUE' };
        if (x > 8 && y < 6) return { type: 'BASE', color: 'YELLOW' };
        if (x < 6 && y > 8) return { type: 'BASE', color: 'RED' };
        if (x > 8 && y > 8) return { type: 'BASE', color: 'GREEN' };

        // Center Triangle area
        if (x >= 6 && x <= 8 && y >= 6 && y <= 8) return { type: 'CENTER' };

        // Home Paths (Stairs)
        if (x === 7 && y >= 9 && y <= 13) return { type: 'HOME_PATH', color: 'RED', step: 14 - y };
        if (y === 7 && x >= 9 && x <= 13) return { type: 'HOME_PATH', color: 'GREEN', step: 14 - x };
        if (x === 7 && y >= 1 && y <= 5) return { type: 'HOME_PATH', color: 'YELLOW', step: y }; // Actually Yellow is usually Top Right, Blue Top Left. Ludo standard: Yellow Top, Blue Left?
        // Let's stick to our verified layout: Yellow Top Right Base. 
        // Wait. My Base layout: BL=Red, TL=Blue, TR=Yellow, BR=Green.
        // So Yellow is Top Right.
        // Yellow Home Path is usually vertical down from top? (x=7, y=1-5). Correct.
        if (y === 7 && x >= 1 && x <= 5) return { type: 'HOME_PATH', color: 'BLUE', step: x };

        return { type: 'TRACK' };
    };

    return (
        <div className="relative w-full aspect-square bg-[#5D4037] p-[10px] rounded-sm shadow-2xl border-[12px] border-[#3E2723]">
            <div
                className="w-full h-full grid bg-[#FAF3E0]"
                style={{
                    gridTemplateColumns: `repeat(15, 1fr)`,
                    gridTemplateRows: `repeat(15, 1fr)`,
                    backgroundImage: "url('/wood-texture.png')", // Mock
                    backgroundSize: 'cover'
                }}
            >
                {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, i) => {
                    const x = i % GRID_SIZE;
                    const y = Math.floor(i / GRID_SIZE);
                    const cell = getCellType(x, y);

                    if (cell.type === 'BASE') return <div key={i} />; // Handled by overlay

                    let bgClass = "bg-transparent border border-[#D4C4A8]/50";

                    if (cell.type === 'TRACK') {
                        // Check if start spot: 
                        // Blue: (1,8) -> (0,8)
                        // Yellow: (8,1) -> (8,0)
                        // Green: (13,6) -> (14,6)
                        // Red: (6,13) -> (6,14)

                        // New Logic: Start Spots
                        if (x === 6 && y === 14) { bgClass = "bg-red-400 border-red-600 border-2"; }
                        else if (x === 0 && y === 6) { bgClass = "bg-blue-400 border-blue-600 border-2"; } // Blue: 2nd sq above (0,6)
                        else if (x === 8 && y === 0) { bgClass = "bg-yellow-400 border-yellow-600 border-2"; }
                        else if (x === 14 && y === 8) { bgClass = "bg-green-400 border-green-600 border-2"; } // Green: 2nd sq below (14,8)
                        else {
                            bgClass = "bg-[#FDF6E3] border border-[#BCAAA4]";
                        }

                        // Gate Markers (Small Circle)
                        if ((x === 0 && y === 7) || (x === 14 && y === 7) || (x === 7 && y === 0) || (x === 7 && y === 14)) {
                            // Will be rendered as child below
                        }

                    } else if (cell.type === 'HOME_PATH') {
                        // Solid color for stairs
                        bgClass = THEME[cell.color as PlayerColor].base; // Use base color for stairs
                        bgClass += " opacity-80 border-white/20";
                    } else if (cell.type === 'CENTER') {
                        // Center Triangle
                        bgClass = "bg-gradient-to-br from-[#D6A46F] to-[#8D6E63]"; // Generic center
                    }

                    // Find active tokens
                    const activeTokens = (Object.values(players) as any[]).flatMap(p => p.tokens).filter((t: Token) => {
                        if (cell.type === 'TRACK' && t.status === 'ACTIVE') {
                            // Approximate mapping 0-51 loop
                            // Need robustness here context mapping
                            // Simplified: just match index in pathMap if valid
                            const pos = pathMap[t.position];
                            return pos && pos.x === x && pos.y === y;
                        }
                        if (cell.type === 'HOME_PATH' && t.status === 'FINISHED' && t.color === cell.color) {
                            return t.step === (cell as any).step;
                        }
                        return false;
                    });

                    return (
                        <div key={i} className={clsx("relative flex items-center justify-center", bgClass)}>
                            {activeTokens.map((t, idx) => (
                                <div key={t.id} className={clsx("absolute z-10", idx > 0 && "translate-x-1 translate-y-1")}>
                                    <Piece
                                        color={t.color}
                                        size={26} // Slightly smaller for track
                                        active={currentTurn === t.color && canMove}
                                        onClick={() => moveToken(t.id)}
                                    />
                                </div>
                            ))}

                            {/* Step Number */}
                            {cell.type === 'HOME_PATH' && (
                                <span className="text-white/50 text-xs font-bold pointer-events-none">{(cell as any).step}</span>
                            )}

                            {/* Gate Marker */}
                            {cell.type === 'TRACK' && ((x === 0 && y === 7) || (x === 14 && y === 7) || (x === 7 && y === 0) || (x === 7 && y === 14)) && (
                                <div className={clsx("absolute w-3 h-3 rounded-full border border-black/20",
                                    (x === 0 && y === 7) ? "bg-neo-blue" :
                                        (x === 14 && y === 7) ? "bg-neo-green" :
                                            (x === 7 && y === 0) ? "bg-neo-yellow" : "bg-neo-red"
                                )} />
                            )}
                        </div>
                    );
                })}
            </div>

            {/* Bases */}
            <BaseOverlay color="BLUE" startX={0} startY={0} />
            <BaseOverlay color="YELLOW" startX={9} startY={0} />
            <BaseOverlay color="RED" startX={0} startY={9} />
            <BaseOverlay color="GREEN" startX={9} startY={9} />

            {/* Center Triangles Overlay (Optional for perfect look) */}
            <div className="absolute left-[40%] top-[40%] w-[20%] h-[20%] bg-[#5D4037] flex items-center justify-center border-4 border-[#3E2723]">
                <div className="text-white/20 text-xs text-center uppercase font-serif tracking-widest p-2">
                    Neoclassic Ludo
                </div>
            </div>
        </div>
    );
};
