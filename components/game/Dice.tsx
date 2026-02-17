'use client';
import { clsx } from "clsx";
import { useGameStore } from "./store";

const DiceFace = ({ value }: { value: number }) => {
    return (
        <div className={clsx(
            "w-20 h-20 bg-neo-ivory rounded-xl border-2 border-neo-wood-dark shadow-md flex items-center justify-center text-4xl font-serif text-black",
            "transition-transform transform hover:scale-105"
        )}>
            {value}
        </div>
    );
};

export const Dice = () => {
    const { diceValue, diceRolled, rollDice, canMove, currentTurn, skipTurn } = useGameStore();

    return (
        <div className="flex flex-col items-center gap-4 bg-neo-wood-light/90 p-6 rounded-lg shadow-lg border-2 border-neo-wood-dark w-64 backdrop-blur-sm">
            <h2 className="text-xl font-bold text-neo-wood-dark uppercase tracking-wider">Turn: <span className={clsx(
                "font-extrabold",
                currentTurn === 'RED' && "text-neo-red",
                currentTurn === 'BLUE' && "text-neo-blue",
                currentTurn === 'GREEN' && "text-neo-green",
                currentTurn === 'YELLOW' && "text-neo-yellow",
            )}>{currentTurn}</span></h2>

            <div className="h-24 flex items-center justify-center">
                {diceValue ? (
                    <div className="animate-bounce">
                        <DiceFace value={diceValue} />
                    </div>
                ) : (
                    <div className="w-20 h-20 bg-black/10 rounded-xl flex items-center justify-center text-gray-400">?</div>
                )}
            </div>

            <button
                onClick={diceRolled && !canMove ? skipTurn : rollDice}
                disabled={diceRolled && canMove}
                className={clsx(
                    "w-full py-3 rounded-lg font-bold text-white shadow-md transition-all",
                    (!diceRolled || (!canMove && diceRolled))
                        ? "bg-neo-red hover:bg-red-700 active:scale-95"
                        : "bg-gray-400 cursor-not-allowed"
                )}
            >
                {!diceRolled ? "Gieo Xúc Xắc" : canMove ? `Đã gieo: ${diceValue}` : "Bỏ Lượt"}
            </button>

            <div className="text-xs text-gray-600 mt-2 text-center italic">
                {diceRolled && canMove ? "Chọn quân để đi" : "Nhấn nút để tiếp tục"}
            </div>
        </div>
    );
}
