import { useState } from 'react';
import { HiOutlineUserGroup, HiOutlineMagnifyingGlass } from 'react-icons/hi2';
import { expertiseAPI } from '../api/client';
import ExpertCard from '../components/expertise/ExpertCard';
import LoadingSpinner from '../components/common/LoadingSpinner';

const ExpertisePage = () => {
  const [query, setQuery] = useState('');
  const [experts, setExperts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    setLoading(true);
    setSearched(true);
    try {
      const res = await expertiseAPI.search(query);
      setExperts(res.data.experts || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="page-header flex items-center gap-2">
          <HiOutlineUserGroup className="w-7 h-7 text-emerald-400" />
          Expertise Finder
        </h1>
        <p className="page-subtitle">Discover employees with specific skills and expertise</p>
      </div>

      {/* Search */}
      <form onSubmit={handleSearch} className="mb-8">
        <div className="glass-card flex items-center gap-3 p-3">
          <HiOutlineMagnifyingGlass className="w-5 h-5 text-gray-500 ml-3" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Who knows Kubernetes? Who worked on the payment system?"
            className="flex-1 bg-transparent border-0 text-gray-100 placeholder:text-gray-500 focus:outline-none text-sm py-2"
          />
          <button type="submit" className="btn-primary" disabled={loading || !query.trim()}>
            {loading ? 'Searching...' : 'Search'}
          </button>
        </div>
      </form>

      {/* Suggestions */}
      {!searched && (
        <div className="glass-card p-10 text-center">
          <HiOutlineUserGroup className="w-16 h-16 text-gray-700 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-300 mb-2">Search for expertise</h3>
          <p className="text-sm text-gray-500 mb-6">Find the right people for any topic or skill</p>
          <div className="flex flex-wrap justify-center gap-2">
            {['Kubernetes', 'Machine Learning', 'React', 'AWS', 'Python', 'Project Management'].map((s) => (
              <button
                key={s}
                onClick={() => { setQuery(s); }}
                className="text-xs px-4 py-2 bg-dark-850 border border-dark-700 rounded-xl text-gray-400 hover:text-gray-200 hover:border-primary-500/30 transition-all"
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Results */}
      {loading ? (
        <div className="flex items-center justify-center h-48">
          <LoadingSpinner size="lg" text="Searching expertise..." />
        </div>
      ) : searched && experts.length > 0 ? (
        <div className="space-y-4">
          <p className="text-sm text-gray-500">{experts.length} expert{experts.length !== 1 ? 's' : ''} found for "{query}"</p>
          {experts.map((expert, i) => (
            <ExpertCard key={i} expert={expert} />
          ))}
        </div>
      ) : searched ? (
        <div className="glass-card p-10 text-center">
          <p className="text-gray-400">No experts found for "{query}". More documents and meeting data will improve results.</p>
        </div>
      ) : null}
    </div>
  );
};

export default ExpertisePage;
