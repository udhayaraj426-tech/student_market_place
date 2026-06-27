import React, { useState, useEffect } from 'react';
import GlassCard from '../components/GlassCard';
import { FolderOpen, ArrowRight, Download, BookOpen, GraduationCap } from 'lucide-react';

export default function PassDownHub({ token, navigateToResource }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDept, setSelectedDept] = useState('ALL');

  const fetchPassDowns = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/resources?isPassDown=true', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (!data.error) {
        setItems(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPassDowns();
  }, []);

  const depts = ['ALL', 'CSE', 'ECE', 'MECH', 'CIVIL', 'MATH'];

  const filteredItems = selectedDept === 'ALL'
    ? items
    : items.filter(item => 
        item.owner.department.toUpperCase().includes(selectedDept) ||
        item.title.toUpperCase().includes(selectedDept) ||
        item.description.toUpperCase().includes(selectedDept)
      );

  return (
    <div className="space-y-6">
      
      <div className="relative p-6 rounded-2xl glass-card border border-brand-ice border-opacity-35 overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="absolute top-0 right-0 w-48 h-48 bg-yellow-500 rounded-full blur-[80px] opacity-10 pointer-events-none"></div>
        <div className="space-y-2 max-w-lg">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-yellow-500 bg-opacity-20 text-yellow-400 text-[10px] font-extrabold uppercase tracking-wide">
            <GraduationCap size={12} /> Senior Legacy Archive
          </span>
          <h2 className="text-2xl font-extrabold text-white">Semester Pass-Down Hub</h2>
          <p className="text-xs text-slate-300 leading-relaxed">
            Graduating final-year students transfer lab manuals, check records, notes booklets, and placement manuals to incoming junior years. Build the legacy!
          </p>
        </div>

        <div className="p-4 rounded-xl bg-brand-blue bg-opacity-50 text-slate-300 text-xs max-w-xs shrink-0 leading-relaxed border border-brand-blue border-opacity-40">
          📂 <strong>Legacy Materials:</strong> These academic resources are handed over permanently or lent on a long-term semester basis.
        </div>
      </div>

      {/* Dept filter selectors */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        {depts.map(dept => (
          <button
            key={dept}
            onClick={() => setSelectedDept(dept)}
            className={`px-4 py-2 rounded-xl text-xs font-bold shrink-0 transition-all border ${
              selectedDept === dept
                ? 'bg-yellow-500 text-brand-dark border-transparent shadow'
                : 'glass-card text-slate-300 hover:text-white border-brand-blue border-opacity-40 hover:border-brand-ice'
            }`}
          >
            {dept === 'ALL' ? 'All Departments' : `${dept} Department`}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2].map(n => <GlassCard key={n} className="h-48 animate-pulse" />)}
        </div>
      ) : filteredItems.length === 0 ? (
        <GlassCard className="text-center py-16 max-w-md mx-auto">
          <p className="text-slate-400 text-xs font-semibold mb-2">No legacy materials found</p>
          <p className="text-[11px] text-slate-500 max-w-xs mx-auto leading-relaxed">
            No pass-down files or books are listed for this filter. Check back when semester midterms end!
          </p>
        </GlassCard>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredItems.map(item => (
            <GlassCard
              key={item.id}
              hoverGlow={true}
              onClick={() => navigateToResource(item.id)}
              className="border border-brand-blue border-opacity-40 hover:border-yellow-500 hover:border-opacity-50 flex flex-col justify-between h-48 cursor-pointer relative"
            >
              {/* Folder Icon style header */}
              <div className="flex items-start justify-between">
                <div className="p-3 bg-yellow-500 bg-opacity-15 text-yellow-400 rounded-xl">
                  <FolderOpen size={24} />
                </div>
                
                <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wide">
                  {item.owner.department} legacy
                </span>
              </div>

              {/* Title & info */}
              <div className="my-3">
                <h4 className="text-xs font-bold text-white line-clamp-1">{item.title}</h4>
                <p className="text-[10px] text-slate-400 line-clamp-2 mt-1 leading-relaxed">{item.description}</p>
              </div>

              {/* Footer */}
              <div className="pt-2 border-t border-brand-blue border-opacity-30 flex items-center justify-between mt-auto">
                <span className="text-[9px] text-slate-400">Contributor: {item.owner.name}</span>
                <span className="text-[9px] text-brand-ice font-bold flex items-center gap-0.5">
                  View Folder <ArrowRight size={10} />
                </span>
              </div>
            </GlassCard>
          ))}
        </div>
      )}
    </div>
  );
}
