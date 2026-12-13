interface LoadingScreenProps {
  visible: boolean;
}

export function LoadingScreen({ visible }: LoadingScreenProps) {
  if (!visible) return null;

  return (
    <div
      role="status"
      aria-label="Loading 3D Automotive Portfolio"
      className="fixed inset-0 z-50 bg-[#F4F0FA] dark:bg-[#08070D] flex flex-col items-center justify-center px-6 transition-colors"
    >
      <div className="w-full max-w-sm space-y-5 text-center">
        <div className="font-display text-2xl sm:text-3xl font-bold tracking-wider text-[#140F1F] dark:text-white">
          DHINESH <span className="text-[#B45309] dark:text-[#D9A441]">JAYAVEL</span>
        </div>
        <p className="text-xs font-mono tracking-widest text-[#483C61] dark:text-[#C9BEDB] uppercase">
          Initializing 3D Automotive Garage
        </p>
        <div className="h-1 w-full bg-purple-200 dark:bg-[#17131D] overflow-hidden border border-purple-300 dark:border-[#30104F] rounded-full">
          <div className="h-full w-2/3 bg-gradient-to-r from-[#7E22CE] via-[#FF32C8] to-[#D9A441] animate-[loadingSlide_1.2s_ease-in-out_infinite]" />
        </div>
      </div>
      <style>{`
        @keyframes loadingSlide {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(160%); }
        }
      `}</style>
    </div>
  );
}
