import { motion, AnimatePresence } from 'framer-motion';

const priorityConfig = {
  low:    { label: 'Low',    dot: 'bg-emerald-400', badge: 'bg-emerald-400/15 text-emerald-300 border border-emerald-400/30', order: 1 },
  medium: { label: 'Medium', dot: 'bg-amber-400',   badge: 'bg-amber-400/15 text-amber-300 border border-amber-400/30',     order: 2 },
  high:   { label: 'High',   dot: 'bg-rose-400',    badge: 'bg-rose-400/15 text-rose-300 border border-rose-400/30',         order: 3 },
};

const statusConfig = {
  pending:     { badge: 'bg-slate-400/15 text-slate-300 border border-slate-400/30' },
  in_progress: { badge: 'bg-violet-400/15 text-violet-300 border border-violet-400/30' },
  completed:   { badge: 'bg-emerald-400/15 text-emerald-300 border border-emerald-400/30' },
};

const isOverdue = (due_date, status) => {
  if (!due_date || status === 'completed') return false;
  return new Date(due_date) < new Date();
};

const TaskTable = ({ tasks, onEdit, onDelete, onStatusChange }) => {
  if (tasks.length === 0) {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-20">
        <motion.div
          animate={{ y: [0, -10, 0] }}
          transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
          className="text-6xl mb-4"
        >📋</motion.div>
        <p className="text-white/60 text-lg font-medium">No tasks here</p>
        <p className="text-white/30 text-sm mt-1">Hit "New Task" to get started</p>
      </motion.div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left border-b border-white/10">
            {['', 'Task', 'Status', 'Priority', 'Due Date', 'Actions'].map((h) => (
              <th key={h} className="pb-4 pr-4 text-xs font-semibold text-white/40 uppercase tracking-wider">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          <AnimatePresence>
            {tasks.map((task, i) => {
              const overdue = isOverdue(task.due_date, task.status);
              const done = task.status === 'completed';

              return (
                <motion.tr
                  key={task.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ duration: 0.3, delay: i * 0.04 }}
                  className="task-row group"
                >
                  {/* Quick-complete checkbox */}
                  <td className="py-4 pr-3 w-8">
                    <motion.button
                      whileHover={{ scale: 1.15 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => onStatusChange(task.id, done ? 'pending' : 'completed')}
                      title={done ? 'Mark as pending' : 'Mark as completed'}
                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all duration-200 ${
                        done
                          ? 'bg-emerald-500 border-emerald-500 text-white'
                          : 'border-white/20 hover:border-emerald-400/60 bg-transparent'
                      }`}
                    >
                      {done && (
                        <motion.span
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          className="text-[10px] leading-none"
                        >✓</motion.span>
                      )}
                    </motion.button>
                  </td>

                  {/* Title */}
                  <td className="py-4 pr-4 max-w-[220px]">
                    <p className={`font-semibold transition-colors truncate ${done ? 'line-through text-white/30' : 'text-white/90 group-hover:text-white'}`}>
                      {task.title}
                    </p>
                    {task.description && (
                      <p className="text-white/35 text-xs mt-0.5 truncate">{task.description}</p>
                    )}
                  </td>

                  {/* Status */}
                  <td className="py-4 pr-4">
                    <select
                      value={task.status}
                      onChange={(e) => onStatusChange(task.id, e.target.value)}
                      className={`text-xs font-semibold px-3 py-1.5 rounded-full cursor-pointer border-0 ${statusConfig[task.status].badge}`}
                      style={{ background: 'transparent' }}
                    >
                      <option value="pending">Pending</option>
                      <option value="in_progress">In Progress</option>
                      <option value="completed">Completed</option>
                    </select>
                  </td>

                  {/* Priority */}
                  <td className="py-4 pr-4">
                    <span className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full ${priorityConfig[task.priority].badge}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${task.priority === 'high' ? 'pulse-dot' : ''} ${priorityConfig[task.priority].dot}`} />
                      {priorityConfig[task.priority].label}
                    </span>
                  </td>

                  {/* Due Date */}
                  <td className="py-4 pr-4">
                    {task.due_date ? (
                      <span className={`inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-lg font-medium ${
                        overdue
                          ? 'bg-rose-500/15 text-rose-400 border border-rose-500/30'
                          : 'bg-white/5 text-white/50'
                      }`}>
                        {overdue && <span className="pulse-dot w-1.5 h-1.5 rounded-full bg-rose-400 inline-block" />}
                        {new Date(task.due_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        {overdue && <span className="font-bold">· Overdue</span>}
                      </span>
                    ) : (
                      <span className="text-white/20 text-xs">—</span>
                    )}
                  </td>

                  {/* Actions */}
                  <td className="py-4">
                    <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                      <motion.button
                        whileHover={{ scale: 1.08 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => onEdit(task)}
                        className="text-xs px-3 py-1.5 rounded-lg font-semibold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 hover:bg-indigo-500/35 transition-colors"
                      >Edit</motion.button>
                      <motion.button
                        whileHover={{ scale: 1.08 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => onDelete(task.id)}
                        className="text-xs px-3 py-1.5 rounded-lg font-semibold bg-rose-500/20 text-rose-300 border border-rose-500/30 hover:bg-rose-500/35 transition-colors"
                      >Delete</motion.button>
                    </div>
                  </td>
                </motion.tr>
              );
            })}
          </AnimatePresence>
        </tbody>
      </table>
    </div>
  );
};

export default TaskTable;
