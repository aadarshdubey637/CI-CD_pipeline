import { motion } from 'framer-motion';

const ProgressBar = ({ total, completed }) => {
  const pct = total === 0 ? 0 : Math.round((completed / total) * 100);

  return (
    <div className="px-6 py-4 border-b border-white/8">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-semibold text-white/40 uppercase tracking-wider">Overall Progress</span>
        <motion.span
          key={pct}
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-sm font-bold text-white"
        >
          {pct}%
        </motion.span>
      </div>
      <div className="h-2 rounded-full bg-white/8 overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className="h-full rounded-full"
          style={{
            background: pct === 100
              ? 'linear-gradient(90deg, #10b981, #34d399)'
              : 'linear-gradient(90deg, #6366f1, #a855f7)',
            boxShadow: pct > 0 ? '0 0 10px rgba(99,102,241,0.5)' : 'none',
          }}
        />
      </div>
      {pct === 100 && total > 0 && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-xs text-emerald-400 mt-1.5 font-medium"
        >
          🎉 All tasks completed!
        </motion.p>
      )}
    </div>
  );
};

export default ProgressBar;
