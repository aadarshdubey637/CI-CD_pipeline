import { motion } from 'framer-motion';

const SORT_OPTIONS = [
  { value: 'created_desc', label: 'Newest First' },
  { value: 'created_asc',  label: 'Oldest First' },
  { value: 'due_asc',      label: 'Due Soon' },
  { value: 'priority',     label: 'Priority' },
  { value: 'title',        label: 'A → Z' },
];

const SearchSort = ({ search, onSearch, sort, onSort }) => (
  <div className="flex flex-col sm:flex-row gap-3">
    {/* Search */}
    <div className="relative flex-1">
      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30 text-sm pointer-events-none">🔍</span>
      <input
        type="text"
        value={search}
        onChange={(e) => onSearch(e.target.value)}
        placeholder="Search tasks..."
        className="w-full pl-9 pr-4 py-2.5 rounded-xl text-sm text-white input-dark"
      />
      {search && (
        <motion.button
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          onClick={() => onSearch('')}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/70 text-xs font-bold transition-colors"
        >
          ✕
        </motion.button>
      )}
    </div>

    {/* Sort */}
    <select
      value={sort}
      onChange={(e) => onSort(e.target.value)}
      className="py-2.5 px-4 rounded-xl text-sm input-dark"
      style={{ minWidth: '150px' }}
    >
      {SORT_OPTIONS.map(o => (
        <option key={o.value} value={o.value}>{o.label}</option>
      ))}
    </select>
  </div>
);

export default SearchSort;
