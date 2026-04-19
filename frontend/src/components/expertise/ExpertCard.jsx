import { HiOutlineStar, HiOutlineAcademicCap } from 'react-icons/hi2';

const ExpertCard = ({ expert }) => {
  const { user, skills, expertiseScore, relevanceScore, matchedSkills } = expert;

  return (
    <div className="glass-card-hover p-6 animate-slide-up">
      <div className="flex items-start gap-4">
        <div className="w-12 h-12 bg-gradient-to-br from-primary-400 to-purple-500 rounded-full flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
          {user?.name?.charAt(0)?.toUpperCase() || '?'}
        </div>

        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-semibold text-gray-200">{user?.name}</h3>
          <p className="text-xs text-gray-500">{user?.email}</p>

          {/* Relevance Score */}
          <div className="flex items-center gap-3 mt-3">
            <div className="flex items-center gap-1.5">
              <HiOutlineStar className="w-4 h-4 text-amber-400" />
              <span className="text-xs text-gray-400">Relevance: <span className="text-amber-400 font-semibold">{Math.round(relevanceScore * 100)}%</span></span>
            </div>
            <div className="flex items-center gap-1.5">
              <HiOutlineAcademicCap className="w-4 h-4 text-primary-400" />
              <span className="text-xs text-gray-400">Expertise: <span className="text-primary-400 font-semibold">{expertiseScore}/100</span></span>
            </div>
          </div>

          {/* Matched Skills */}
          {matchedSkills?.length > 0 && (
            <div className="mt-3">
              <p className="text-[10px] uppercase tracking-wider text-gray-600 mb-1.5">Matched Skills</p>
              <div className="flex flex-wrap gap-1.5">
                {matchedSkills.map((skill, i) => (
                  <span key={i} className="text-[11px] px-2 py-0.5 bg-emerald-500/10 text-emerald-400 rounded-md border border-emerald-500/20">
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* All Skills */}
          <div className="mt-3">
            <p className="text-[10px] uppercase tracking-wider text-gray-600 mb-1.5">All Skills</p>
            <div className="flex flex-wrap gap-1.5">
              {skills?.slice(0, 8).map((skill, i) => (
                <span key={i} className="text-[11px] px-2 py-0.5 bg-dark-800 text-gray-400 rounded-md border border-dark-700">
                  {skill.name}
                </span>
              ))}
              {skills?.length > 8 && (
                <span className="text-[11px] px-2 py-0.5 text-gray-500">+{skills.length - 8} more</span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExpertCard;
