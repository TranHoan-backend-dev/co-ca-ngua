import { PlayerColor } from '../../types/game';
import { useMemo } from 'react';
import { clsx } from "clsx";

interface PieceProps {
    color: PlayerColor;
    size?: number;
    active?: boolean;
    onClick?: () => void;
    className?: string; // Add className prop
}

export const Piece = ({ color, size = 40, active, onClick, className }: PieceProps) => { // Accept className
    const colorMap = {
        RED: 'fill-neo-red stroke-red-800 text-neo-red',
        BLUE: 'fill-neo-blue stroke-blue-800 text-neo-blue',
        GREEN: 'fill-neo-green stroke-green-800 text-neo-green',
        YELLOW: 'fill-neo-yellow stroke-yellow-800 text-neo-yellow',
    };

    const shadowMap = {
        RED: 'shadow-red-900/50',
        BLUE: 'shadow-blue-900/50',
        GREEN: 'shadow-green-900/50',
        YELLOW: 'shadow-yellow-900/50',
    };

    return (
        <div
            onClick={onClick}
            style={{ width: size, height: size }}
            className={clsx(
                "relative transition-all duration-300 transform rounded-full",
                "shadow-[0_4px_4px_rgba(0,0,0,0.4)]",
                active && "scale-110 -translate-y-2 cursor-pointer z-50 shadow-[0_8px_12px_rgba(0,0,0,0.5)]",
                !active && "cursor-default",
                shadowMap[color],
                className
            )}
        >
            {/* Main Piece Body */}
            <svg
                viewBox="0 0 100 100"
                className={clsx(
                    "relative w-full h-full drop-shadow-sm",
                    colorMap[color]
                )}
            >
                {/* Outer Ring / Base */}
                <circle cx="50" cy="50" r="46" strokeWidth="1" fill="white" className="stroke-white/20" />

                {/* Main Body Color */}
                <circle cx="50" cy="50" r="42" strokeWidth="0" fill="currentColor" />
                {/* Inner Bevel Highlight */}
                <circle cx="50" cy="50" r="38" fill="none" stroke="white" strokeOpacity="0.3" strokeWidth="2" />
                {/* Inner Ring */}
                <circle cx="50" cy="50" r="20" fill="black" fillOpacity="0.2" />
                {/* Top Highlight/Reflection */}
                <ellipse cx="50" cy="30" rx="20" ry="10" fill="white" fillOpacity="0.2" />
            </svg>
        </div>
    );
};
