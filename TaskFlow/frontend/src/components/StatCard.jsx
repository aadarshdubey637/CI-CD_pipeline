import { motion } from 'framer-motion';

const StatCard = ({ title, count, gradient, icon, delay = 0 }) => (
  <motion.div
    initial={{ opacity: 0, y: 30, scale: 0.9 }}
    animate={{ opacity: 1, y: 0, scale: 1 }}
    transition={{ duration: 0.5, delay, ease: 'easeOut' }}
    whileHover={{ y: -6, scale: 1.03 }}
    className={`${gradient} rounded-2xl p-6 relative overflow-hidden cursor-default`}
    style={{ boxShadow: '0 8px 32px rgba(0,0,0,0.3)' }}
  >
    {/* Background shine */}
    <div className="absolute top-0 right-0 w-32 h-32 rounded-full opacity-10"
      style={{ background: 'radial-gradient(circle, white 0%, transparent 70%)', transform: 'translate(30%, -30%)' }} />

    <div className="relative z-10 flex items-start justify-between">
      <div>
        <p className="text-white/70 text-xs font-semibold uppercase tracking-widest mb-2">{title}</p>
        <motion.p
          key={count}
          initial={{ scale: 1.3, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.3 }}
          className="text-4xl font-bold text-white"
        >
          {count}
        </motion.p>
      </div>
      <div className="text-3xl bg-white/15 rounded-xl p-2.5">{icon}</div>
    </div>
  </motion.div>
);

export default StatCard;
