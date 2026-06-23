/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Book, Filter, Search, Award, HelpCircle, Calendar, CornerDownRight, ZoomIn } from 'lucide-react';
import { CompletedPractice } from '../types';

interface LivingLibraryProps {
  history: CompletedPractice[];
}

export default function LivingLibrary({ history }: LivingLibraryProps) {
  const [filterCategory, setFilterCategory] = useState<'all' | 'live_drawing' | 'study_drawing' | 'design' | 'creativity' | 'surprise'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [activeZoomImg, setActiveZoomImg] = useState<string | null>(null);

  // Filter completed practices
  const filteredHistory = history.filter((p) => {
    let matchesCategory = false;
    if (filterCategory === 'all') {
      matchesCategory = true;
    } else if (filterCategory === 'live_drawing') {
      matchesCategory = p.category === 'live_drawing' || (p.category as string) === 'drawing';
    } else {
      matchesCategory = p.category === filterCategory;
    }
    const matchesSearch = p.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          p.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          p.skillsGained.some(s => s.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="flex flex-col gap-5" id="living_library_section">
      {/* Search & Filters */}
      <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Search Input */}
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-neutral-500" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-neutral-950 border border-neutral-800 rounded-lg pl-9 pr-3 py-2 text-sm text-neutral-200 placeholder-neutral-500 focus:outline-none focus:border-amber-500 transition-colors"
            placeholder="Pesquisar práticas e habilidades..."
            id="input_library_search"
          />
        </div>

        {/* Modules Filter Chips */}
        <div className="flex flex-wrap items-center gap-1.5 w-full sm:w-auto">
          {(['all', 'live_drawing', 'study_drawing', 'design', 'creativity', 'surprise'] as const).map((cat) => {
            let label = 'Todos';
            if (cat === 'live_drawing') label = 'Desenho Vivo';
            if (cat === 'study_drawing') label = 'Estudo Técnico';
            if (cat === 'design') label = 'Design';
            if (cat === 'creativity') label = 'Criatividade';
            if (cat === 'surprise') label = 'Surpresa';

            const active = filterCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => setFilterCategory(cat)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                  active
                    ? 'bg-amber-500 border-amber-400 text-neutral-950 shadow-md'
                    : 'bg-neutral-950 border-neutral-800 text-neutral-400 hover:text-neutral-200 hover:border-neutral-700'
                }`}
                id={`btn_filter_${cat}`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Living Library Grid */}
      {filteredHistory.length === 0 ? (
        <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-12 text-center flex flex-col items-center justify-center gap-2">
          <Book className="w-12 h-12 text-neutral-700" />
          <h4 className="font-display font-semibold text-neutral-300">Nenhum registro encontrado</h4>
          <p className="text-xs text-neutral-500 font-mono max-w-sm mt-1">
            Gere novos desafios, pratique-os, e complete-os para alimentar sua biblioteca de evolução criativa.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredHistory.map((item) => (
            <div
              key={item.id}
              className="bg-neutral-900 border border-neutral-800 rounded-xl overflow-hidden flex flex-col justify-between shadow-xl group hover:border-amber-500/30 transition-all"
            >
              {/* Visual media preview block */}
              <div className="bg-neutral-950 relative h-48 border-b border-neutral-800 overflow-hidden flex items-center justify-center">
                {/* User drawing sketch */}
                {item.userDrawingUrl ? (
                  <div className="absolute inset-0 flex items-center justify-center bg-neutral-950">
                    <img
                      src={item.userDrawingUrl}
                      alt="Your Drawing Sketch"
                      className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-300"
                    />
                    <div className="absolute top-2 left-2 px-2 py-0.5 bg-neutral-950/85 text-[10px] font-mono text-amber-500 border border-neutral-800 rounded-lg">
                      Seu Desenho
                    </div>
                  </div>
                ) : item.aiReferenceUrl ? (
                  // Fallback to AI reference if user didn't draw but generated reference
                  <div className="absolute inset-0 flex items-center justify-center bg-neutral-950">
                    <img
                      src={item.aiReferenceUrl}
                      alt="AI Reference Sketch"
                      className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-300"
                    />
                    <div className="absolute top-2 left-2 px-2 py-0.5 bg-neutral-950/85 text-[10px] font-mono text-emerald-400 border border-neutral-800 rounded-lg">
                      Referência IA
                    </div>
                  </div>
                ) : (
                  // Empty draft block
                  <div className="flex flex-col items-center gap-1.5 p-4 text-center">
                    <Book className="w-8 h-8 text-neutral-700" />
                    <span className="text-[11px] font-mono text-neutral-500">Sem rascunho visual anexado</span>
                  </div>
                )}

                {/* Date display badge */}
                <div className="absolute bottom-2 right-2 px-2 py-0.5 bg-neutral-950/90 text-[10px] font-mono text-neutral-400 border border-neutral-800 rounded">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {new Date(item.completedAt).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })}
                  </span>
                </div>

                {/* Zoom button */}
                {(item.userDrawingUrl || item.aiReferenceUrl) && (
                  <button
                    onClick={() => setActiveZoomImg(item.userDrawingUrl || item.aiReferenceUrl || null)}
                    className="absolute top-2 right-2 p-1.5 bg-neutral-950/90 text-neutral-300 border border-neutral-800 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer hover:bg-neutral-800"
                    title="Ampliar imagem original"
                  >
                    <ZoomIn className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Contents and Details */}
              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-1.5 mb-1.5 text-xs font-mono text-amber-500">
                    <span>{item.type}</span>
                    <span className="text-neutral-700">•</span>
                    <span className={`px-1.5 py-0.5 rounded text-[10px] uppercase font-bold ${
                      item.difficulty === 'Hard' ? 'bg-red-500/10 text-red-400' :
                      item.difficulty === 'Medium' ? 'bg-amber-500/10 text-amber-400' :
                      'bg-emerald-500/10 text-emerald-400'
                    }`}>
                      {item.difficulty}
                    </span>
                  </div>

                  <h3 className="font-display font-bold text-neutral-100 mb-1 leading-snug">
                    {item.title}
                  </h3>

                  <p className="text-xs text-neutral-400 line-clamp-3 mb-3 leading-relaxed">
                    {item.description}
                  </p>
                </div>

                <div>
                  {/* Skills increased chips */}
                  <div className="flex flex-wrap gap-1 mt-2 pb-3 border-b border-neutral-800/60">
                    {item.skillsGained.map((skill) => (
                      <span
                        key={skill}
                        className="text-[10px] font-mono px-2 py-0.5 bg-neutral-950 text-neutral-400 rounded-md border border-neutral-800 flex items-center gap-1"
                      >
                        <Award className="w-3 h-3 text-amber-500" />
                        {skill}
                      </span>
                    ))}
                  </div>

                  {/* Notes & Time spent row */}
                  <div className="flex justify-between items-center text-xs font-mono text-neutral-500 mt-3 pt-1">
                    <span>Duração: <strong className="text-neutral-300">{item.timeSpentMinutes} min</strong></span>
                    {item.userNotes && (
                      <span className="truncate max-w-[120px] italic text-neutral-400 shrink-0" title={item.userNotes}>
                        "{item.userNotes}"
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Lightbox zoom modal implementation */}
      {activeZoomImg && (
        <div
          className="fixed inset-0 bg-neutral-950/95 z-50 flex items-center justify-center p-4 cursor-pointer"
          onClick={() => setActiveZoomImg(null)}
        >
          <div className="relative max-w-3xl max-h-[90vh] bg-neutral-900 border border-neutral-800 rounded-xl overflow-hidden p-1 shadow-2xl">
            <img src={activeZoomImg} alt="Original high-res" className="w-full h-auto max-h-[85vh] object-contain rounded-lg" />
            <p className="text-center font-mono text-xs text-neutral-500 py-2">
              Clique em qualquer lugar fora para fechar o modo foco.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
