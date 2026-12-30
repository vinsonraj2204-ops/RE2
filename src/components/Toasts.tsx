import { AnimatePresence, motion } from 'framer-motion';
import { useStore } from '../store/StoreContext';
import { IconCheck } from './Icons';

export function Toasts() {
  const { toasts } = useStore();
  return (
    <div className="pointer-events-none fixed bottom-5 left-1/2 z-[120] flex -translate-x-1/2 flex-col items-center gap-2">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.97 }}
            className="pointer-events-auto flex items-center gap-2 rounded-full bg-land-950 px-5 py-2.5 text-xs font-medium tracking-wide text-ivory shadow-lift ring-1 ring-gold-500/40"
          >
            <IconCheck className="h-4 w-4 text-gold-400" />
            {t.message}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
