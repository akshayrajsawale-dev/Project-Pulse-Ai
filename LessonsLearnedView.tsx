/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { BookOpen, Search, Filter, Plus, BookCheck, ShieldAlert, Sparkles, CheckCircle2 } from 'lucide-react';
import { ConstructionProject, LessonsLearned } from '../types';

interface LessonsLearnedViewProps {
  project: ConstructionProject;
}

export default function LessonsLearnedView({
  project
}: LessonsLearnedViewProps) {
  const [lessons, setLessons] = useState<LessonsLearned[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [isLoading, setIsLoading] = useState(false);

  // Form states to add new lessons
  const [showAddForm, setShowAddForm] = useState(false);
  const [newCategory, setNewCategory] = useState<'Concrete' | 'MEP' | 'Foundations' | 'Safety' | 'Procurement' | 'Finishing'>('Concrete');
  const [newProblem, setNewProblem] = useState('');
  const [newImpact, setNewImpact] = useState('');
  const [newSolution, setNewSolution] = useState('');
  const [newRecommendation, setNewRecommendation] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchLessons = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(`/api/projects/${project.id}/lessons`);
      const data = await response.json();
      setLessons(data);
    } catch (err) {
      console.error("Error fetching lessons learned:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchLessons();
  }, [project.id]);

  const handleAddLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProblem.trim() || !newSolution.trim()) return;

    setIsSubmitting(true);
    try {
      const response = await fetch(`/api/projects/${project.id}/lessons`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category: newCategory,
          problem: newProblem,
          impact: newImpact,
          solution: newSolution,
          recommendation: newRecommendation
        })
      });
      if (response.ok) {
        // Clear form and reload
        setNewProblem('');
        setNewImpact('');
        setNewSolution('');
        setNewRecommendation('');
        setShowAddForm(false);
        await fetchLessons();
      }
    } catch (err) {
      console.error("Error saving lesson:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const categories = ['All', 'Concrete', 'MEP', 'Foundations', 'Safety', 'Procurement', 'Finishing'];

  const filteredLessons = lessons.filter(les => {
    const matchesSearch = les.problem.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          les.recommendation.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          les.category.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || les.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <BookOpen className="h-6 w-6 text-blue-600" />
            <h2 className="text-xl md:text-2xl font-extrabold text-slate-900 tracking-tight">
              Lessons Learned Registry
            </h2>
          </div>
          <p className="text-xs md:text-sm text-slate-400 font-semibold">
            Search historical construction bottlenecks and reference preventative blueprints to avoid repeating critical mistakes.
          </p>
        </div>
        
        {/* Trigger Form Toggle button */}
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="bg-blue-600 hover:bg-blue-700 text-white font-extrabold px-4 py-2.5 rounded-xl text-xs shadow-md shadow-blue-600/10 active:scale-95 transition-all flex items-center justify-center space-x-1.5 self-start md:self-auto cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>Record New Lesson</span>
        </button>
      </div>

      {/* Add New Lesson Form Collapsible Drawer */}
      {showAddForm && (
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-4">
          <div className="border-b border-slate-50 pb-3">
            <h3 className="font-extrabold text-slate-800 text-sm">Add Lessons Learned Blueprint</h3>
            <p className="text-[10px] text-slate-400 font-semibold">Log a recent site issue, immediate solution, and recommendation guidelines</p>
          </div>

          <form onSubmit={handleAddLesson} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Category selection */}
            <div className="space-y-1.5 md:col-span-2">
              <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider block">Category</label>
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value as any)}
                className="bg-slate-50 border border-slate-200 text-xs font-bold text-slate-700 rounded-xl py-2 px-3 focus:outline-none focus:ring-1 focus:ring-blue-500"
              >
                {categories.filter(c => c !== 'All').map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            {/* Problem description */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider block">Problem Description</label>
              <textarea
                value={newProblem}
                onChange={(e) => setNewProblem(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 text-xs font-medium text-slate-700 rounded-xl py-2 px-3 focus:outline-none focus:ring-1 focus:ring-blue-500 min-h-[80px]"
                placeholder="Describe the defect or schedule blocker faced..."
                required
              />
            </div>

            {/* Financial or Schedule impact */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider block">Impact Caused</label>
              <textarea
                value={newImpact}
                onChange={(e) => setNewImpact(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 text-xs font-medium text-slate-700 rounded-xl py-2 px-3 focus:outline-none focus:ring-1 focus:ring-blue-500 min-h-[80px]"
                placeholder="Estimate cost lost or days delayed..."
              />
            </div>

            {/* Immediate solution */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider block">Immediate Solution Applied</label>
              <textarea
                value={newSolution}
                onChange={(e) => setNewSolution(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 text-xs font-medium text-slate-700 rounded-xl py-2 px-3 focus:outline-none focus:ring-1 focus:ring-blue-500 min-h-[80px]"
                placeholder="What corrective action resolved it..."
                required
              />
            </div>

            {/* Future recommendation */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider block">Preventative Recommendation (Lesson)</label>
              <textarea
                value={newRecommendation}
                onChange={(e) => setNewRecommendation(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 text-xs font-medium text-slate-700 rounded-xl py-2 px-3 focus:outline-none focus:ring-1 focus:ring-blue-500 min-h-[80px]"
                placeholder="What standard operating procedure avoids this in the future..."
                required
              />
            </div>

            {/* Form Actions */}
            <div className="md:col-span-2 flex justify-end space-x-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-bold py-2 px-4 rounded-xl cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-extrabold py-2 px-5 rounded-xl shadow-md shadow-blue-500/10 cursor-pointer"
              >
                {isSubmitting ? 'Saving...' : 'Save Lesson Blueprint'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
        {/* Category filter pills */}
        <div className="flex items-center space-x-1.5 overflow-x-auto w-full sm:w-auto pb-1 scrollbar-none">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg whitespace-nowrap cursor-pointer transition-all ${
                selectedCategory === cat 
                  ? 'bg-slate-900 text-white' 
                  : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Search Input */}
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search problem or solutions..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white border border-slate-200 text-xs rounded-xl py-2 pl-9 pr-4 focus:outline-none focus:ring-1 focus:ring-blue-500 text-slate-700 shadow-sm font-semibold"
          />
        </div>
      </div>

      {/* Lessons List render */}
      {isLoading ? (
        <div className="bg-white p-20 rounded-2xl border border-slate-100 text-center space-y-3">
          <div className="h-8 w-8 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin mx-auto" />
          <p className="text-xs text-slate-400 font-semibold">Indexing historical risk catalogs...</p>
        </div>
      ) : filteredLessons.length === 0 ? (
        <div className="bg-white p-20 rounded-2xl border border-slate-100 text-center space-y-3">
          <BookCheck className="h-12 w-12 text-slate-300 mx-auto" />
          <h4 className="font-bold text-slate-700">No Lessons Learned Match</h4>
          <p className="text-xs text-slate-400 max-w-sm mx-auto font-medium">No archived lessons match your current query or category filter. Try adding a new blueprint.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {filteredLessons.map((les) => (
            <div key={les.id} className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden p-6 space-y-4">
              {/* Header */}
              <div className="flex items-center justify-between border-b border-slate-50 pb-3">
                <div className="flex items-center space-x-2">
                  <span className="bg-blue-50 text-blue-600 border border-blue-150 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full uppercase">
                    {les.category}
                  </span>
                  <span className="text-xs text-slate-400 font-semibold">Logged on: {les.dateAdded}</span>
                </div>
                <span className="text-[10px] text-slate-400 font-mono">ID: {les.id}</span>
              </div>

              {/* Problem & Impact */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <span className="text-[9px] uppercase font-bold text-slate-400 tracking-wider flex items-center space-x-1">
                    <ShieldAlert className="h-3.5 w-3.5 text-rose-500" />
                    <span>Historical Deviation Problem</span>
                  </span>
                  <p className="text-xs font-bold text-slate-800 leading-relaxed">{les.problem}</p>
                </div>
                {les.impact && (
                  <div className="space-y-1">
                    <span className="text-[9px] uppercase font-bold text-slate-400 tracking-wider block">Financial or Schedule Impact</span>
                    <p className="text-xs font-semibold text-rose-700 leading-relaxed bg-rose-50/50 border border-rose-100 px-3 py-1 rounded-lg">{les.impact}</p>
                  </div>
                )}
              </div>

              {/* Solution & Future Recommendation */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-slate-50">
                <div className="space-y-1">
                  <span className="text-[9px] uppercase font-bold text-slate-400 tracking-wider block">Tactical Field Solution Applied</span>
                  <p className="text-xs text-slate-600 font-medium leading-relaxed">{les.solution}</p>
                </div>
                <div className="space-y-1.5 bg-emerald-50/30 border border-emerald-100 p-3.5 rounded-xl">
                  <span className="text-[9px] uppercase font-bold text-emerald-600 tracking-wider block flex items-center space-x-1.5">
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>Future Prevention Directive</span>
                  </span>
                  <p className="text-xs font-bold text-slate-800 leading-relaxed">{les.recommendation}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
