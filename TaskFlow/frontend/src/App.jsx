import { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { getTasks, getStats, createTask, updateTask, deleteTask } from './api/tasks';
import StatCard from './components/StatCard';
import TaskModal from './components/TaskModal';
import TaskTable from './components/TaskTable';
import SearchSort from './components/SearchSort';
import ProgressBar from './components/ProgressBar';
import { ToastProvider, useToast } from './components/Toast';

const FILTERS = [
  { key: 'all',         label: 'All' },
  { key: 'pending',     label: 'Pending' },
  { key: 'in_progress', label: 'In Progress' },
  { key: 'completed',   label: 'Completed' },
];

const PRIORITY_ORDER = { high: 3, medium: 2, low: 1 };

function AppInner() {
  const toast = useToast();

  const [tasks, setTasks]           = useState([]);
  const [stats, setStats]           = useState({ total: 0, pending: 0, in_progress: 0, completed: 0 });
  const [showModal, setShowModal]   = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [loading, setLoading]       = useState(true);
  const [error, setError]           = useState(null);
  const [filter, setFilter]         = useState('all');
  const [search, setSearch]         = useState('');
  const [sort, setSort]             = useState('created_desc');

  const fetchData = useCallback(async () => {
    try {
      setError(null);
      const [tasksRes, statsRes] = await Promise.all([getTasks(), getStats()]);
      setTasks(tasksRes.data);
      setStats(statsRes.data);
    } catch {
      setError('Cannot reach the backend. Make sure FastAPI is running on port 8000.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleSave = async (formData) => {
    try {
      if (editingTask) {
        await updateTask(editingTask.id, formData);
        toast('Task updated successfully!', 'success');
      } else {
        await createTask(formData);
        toast('Task created!', 'success');
      }
      setShowModal(false);
      setEditingTask(null);
      fetchData();
    } catch {
      toast('Failed to save task.', 'error');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this task?')) return;
    try {
      await deleteTask(id);
      toast('Task deleted.', 'info');
      fetchData();
    } catch {
      toast('Failed to delete task.', 'error');
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await updateTask(id, { status });
      const msg = status === 'completed' ? '🎉 Task completed!' : 'Status updated.';
      toast(msg, status === 'completed' ? 'success' : 'info');
      fetchData();
    } catch {
      toast('Failed to update status.', 'error');
    }
  };

  const handleEdit = (task) => { setEditingTask(task); setShowModal(true); };

  // Client-side filter + search + sort
  const displayedTasks = useMemo(() => {
    let result = [...tasks];

    // Status filter
    if (filter !== 'all') result = result.filter(t => t.status === filter);

    // Search
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(t =>
        t.title.toLowerCase().includes(q) ||
        (t.description && t.description.toLowerCase().includes(q))
      );
    }

    // Sort
    result.sort((a, b) => {
      switch (sort) {
        case 'created_asc':
          return new Date(a.created_at) - new Date(b.created_at);
        case 'created_desc':
          return new Date(b.created_at) - new Date(a.created_at);
        case 'due_asc': {
          if (!a.due_date && !b.due_date) return 0;
          if (!a.due_date) return 1;
          if (!b.due_date) return -1;
          return new Date(a.due_date) - new Date(b.due_date);
        }
        case 'priority':
          return PRIORITY_ORDER[b.priority] - PRIORITY_ORDER[a.priority];
        case 'title':
          return a.title.localeCompare(b.title);
        default:
          return 0;
      }
    });

    return result;
  }, [tasks, filter, search, sort]);

  return (
    <div className="bg-animated relative overflow-hidden">
      {/* Floating orbs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="orb1 absolute top-[-200px] left-[-200px] w-[600px] h-[600px] rounded-full opacity-30"
          style={{ background: 'radial-gradient(circle, rgba(99,102,241,0.6) 0%, transparent 70%)' }} />
        <div className="orb2 absolute bottom-[-200px] right-[-200px] w-[700px] h-[700px] rounded-full opacity-25"
          style={{ background: 'radial-gradient(circle, rgba(168,85,247,0.6) 0%, transparent 70%)' }} />
        <div className="orb3 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full opacity-10"
          style={{ background: 'radial-gradient(circle, rgba(236,72,153,0.5) 0%, transparent 70%)' }} />
      </div>

      {/* Grid overlay */}
      <div className="fixed inset-0 pointer-events-none opacity-[0.03]"
        style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)', backgroundSize: '50px 50px' }} />

      {/* Header */}
      <motion.header
        initial={{ y: -60, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="relative z-10 glass border-b border-white/10 sticky top-0"
      >
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <motion.div
              whileHover={{ rotate: 10, scale: 1.1 }}
              className="w-10 h-10 rounded-xl flex items-center justify-center text-xl font-bold"
              style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', boxShadow: '0 4px 15px rgba(99,102,241,0.5)' }}
            >⚡</motion.div>
            <div>
              <h1 className="text-xl font-extrabold gradient-text tracking-tight">TaskFlow</h1>
              <p className="text-white/30 text-xs">Task Management</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Overdue alert badge */}
            {tasks.filter(t => t.due_date && t.status !== 'completed' && new Date(t.due_date) < new Date()).length > 0 && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-400 text-xs font-semibold"
              >
                <span className="pulse-dot w-1.5 h-1.5 rounded-full bg-rose-400 inline-block" />
                {tasks.filter(t => t.due_date && t.status !== 'completed' && new Date(t.due_date) < new Date()).length} Overdue
              </motion.div>
            )}

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => { setEditingTask(null); setShowModal(true); }}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white"
              style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', boxShadow: '0 4px 20px rgba(99,102,241,0.45)' }}
            >
              <span className="text-lg leading-none">+</span>
              New Task
            </motion.button>
          </div>
        </div>
      </motion.header>

      <main className="relative z-10 max-w-7xl mx-auto px-6 py-8">

        {/* Error */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
              className="mb-6 p-4 rounded-2xl border border-rose-500/30 bg-rose-500/10 text-rose-300 text-sm flex items-center gap-3"
            >
              <span className="text-xl">⚠️</span>{error}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <StatCard title="Total Tasks"  count={stats.total}       gradient="stat-blue"   icon="📋" delay={0} />
          <StatCard title="Pending"      count={stats.pending}     gradient="stat-yellow" icon="⏳" delay={0.1} />
          <StatCard title="In Progress"  count={stats.in_progress} gradient="stat-purple" icon="🔄" delay={0.2} />
          <StatCard title="Completed"    count={stats.completed}   gradient="stat-green"  icon="✅" delay={0.3} />
        </div>

        {/* Task panel */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.35 }}
          className="glass rounded-3xl overflow-hidden"
          style={{ boxShadow: '0 20px 60px rgba(0,0,0,0.4)' }}
        >
          {/* Panel header: title + filter tabs */}
          <div className="px-6 py-5 border-b border-white/8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-white">My Tasks</h2>
              <p className="text-white/35 text-xs mt-0.5">
                {displayedTasks.length} of {stats.total} task{stats.total !== 1 ? 's' : ''}
                {search && ` matching "${search}"`}
              </p>
            </div>

            {/* Filter tabs */}
            <div className="flex gap-1 p-1 rounded-xl bg-white/5 border border-white/8">
              {FILTERS.map((f) => (
                <motion.button
                  key={f.key}
                  onClick={() => setFilter(f.key)}
                  whileTap={{ scale: 0.95 }}
                  className="relative px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors"
                  style={{ color: filter === f.key ? 'white' : 'rgba(255,255,255,0.4)' }}
                >
                  {filter === f.key && (
                    <motion.div
                      layoutId="active-filter"
                      className="absolute inset-0 rounded-lg"
                      style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}
                      transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                    />
                  )}
                  <span className="relative z-10">{f.label}</span>
                </motion.button>
              ))}
            </div>
          </div>

          {/* Progress bar */}
          <ProgressBar total={stats.total} completed={stats.completed} />

          {/* Search + Sort bar */}
          <div className="px-6 py-4 border-b border-white/8">
            <SearchSort search={search} onSearch={setSearch} sort={sort} onSort={setSort} />
          </div>

          {/* Table */}
          <div className="p-6">
            {loading ? (
              <div className="space-y-3 py-4">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="h-14 rounded-xl shimmer" />
                ))}
              </div>
            ) : (
              <TaskTable
                tasks={displayedTasks}
                onEdit={handleEdit}
                onDelete={handleDelete}
                onStatusChange={handleStatusChange}
              />
            )}
          </div>
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }}
          className="text-center text-white/20 text-xs mt-8"
        >
          TaskFlow · Built with React + FastAPI
        </motion.p>
      </main>

      <AnimatePresence>
        {showModal && (
          <TaskModal
            task={editingTask}
            onClose={() => { setShowModal(false); setEditingTask(null); }}
            onSave={handleSave}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <AppInner />
    </ToastProvider>
  );
}
