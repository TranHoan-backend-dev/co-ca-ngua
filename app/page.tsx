import { Board } from '@/components/game/Board';
import { Dice } from '@/components/game/Dice';

export default function Home() {
  return (
    <main className="flex min-h-screen bg-[#1a1a1a] relative overflow-hidden">
      {/* Background Texture/Overlay */}
      <div className="absolute inset-0 bg-neo-wood-dark opacity-10 pointer-events-none z-0" />

      {/* Main Content Area: Flex Row for Desktop */}
      <div className="w-full h-screen flex flex-col md:flex-row items-center justify-center p-4 z-10 gap-8 relative">

        {/* Board Container - Centered */}
        <div className="w-full max-w-[90vw] md:w-[60vw] aspect-square flex items-center justify-center transition-all duration-500 order-1 md:order-2 shadow-2xl rounded-lg overflow-hidden">
          <Board />
        </div>

        {/* Dice Panel - Right Side Flex Item */}
        <div className="hidden md:flex flex-col items-center justify-center h-full order-3 min-w-[250px] z-50 animate-in slide-in-from-right fade-in duration-700">
          <Dice />
        </div>

      </div>

      <div className="md:hidden fixed bottom-4 right-4 z-50 scale-75 origin-bottom-right">
        <Dice />
      </div>
    </main>
  );
}
