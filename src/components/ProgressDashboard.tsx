/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend
} from 'recharts';
import { Award, Flame, Calendar, BookOpen, Sparkles, TrendingUp } from 'lucide-react';
import { CompletedPractice } from '../types';

interface ProgressDashboardProps {
  history: CompletedPractice[];
  streakCount: number;
}

export default function ProgressDashboard({ history, streakCount }: ProgressDashboardProps) {
  // Aggregate Drawing Skills
  const defaultDrawingSkills = [
    { subject: 'Gesture', value: 10 },
    { subject: 'Anatomy', value: 10 },
    { subject: 'Perspective', value: 10 },
    { subject: 'Composition', value: 10 },
    { subject: 'Value', value: 10 },
    { subject: 'Environment', value: 10 },
    { subject: 'Character', value: 10 }
  ];

  // Aggregate Design Skills
  const defaultDesignSkills = [
    { subject: 'Typography', value: 10 },
    { subject: 'Layout', value: 10 },
    { subject: 'Color', value: 10 },
    { subject: 'Visual Hierarchy', value: 10 },
    { subject: 'Concept', value: 10 },
    { subject: 'Art Direction', value: 10 }
  ];

  // Update levels dynamically based on practice history
  // Each completion adds 8-15 points to specified skills
  const computedDrawing = [...defaultDrawingSkills];
  const computedDesign = [...defaultDesignSkills];

  history.forEach((practice) => {
    practice.skillsGained.forEach((skill) => {
      // Find inside drawing skills
      const idxDraw = computedDrawing.findIndex(s => s.subject.toLowerCase() === skill.toLowerCase() || skill.toLowerCase().includes(s.subject.toLowerCase()));
      if (idxDraw !== -1) {
        computedDrawing[idxDraw].value = Math.min(100, computedDrawing[idxDraw].value + 15);
      }
      // Find inside design skills
      const idxDes = computedDesign.findIndex(s => s.subject.toLowerCase() === skill.toLowerCase() || skill.toLowerCase().includes(s.subject.toLowerCase()));
      if (idxDes !== -1) {
        computedDesign[idxDes].value = Math.min(100, computedDesign[idxDes].value + 15);
      }
    });
  });

  // Category counts
  const categoriesData = [
    { name: 'Desenho ao Vivo', total: history.filter(h => h.category === 'live_drawing' || (h.category as string) === 'drawing').length },
    { name: 'Estudo Técnico', total: history.filter(h => h.category === 'study_drawing').length },
    { name: 'Design', total: history.filter(h => h.category === 'design').length },
    { name: 'Criatividade', total: history.filter(h => h.category === 'creativity').length },
    { name: 'Surprise Me', total: history.filter(h => h.category === 'surprise').length }
  ];

  // Total Practice Minutes
  const totalMinutes = history.reduce((acc, curr) => acc + curr.timeSpentMinutes, 0);

  // Simple calendar grid array for the past 28 days representing consistent practices
  const renderCalendarHabits = () => {
    const days = [];
    const today = new Date();
    // Generate dates for the last 28 days
    for (let i = 27; i >= 0; i--) {
      const d = new Date();
      d.setDate(today.getDate() - i);
      const dateString = d.toISOString().split('T')[0];
      const itemsCompletedOnThisDay = history.filter(h => h.completedAt.split('T')[0] === dateString);
      days.push({
        date: d,
        count: itemsCompletedOnThisDay.length,
        label: d.toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' })
      });
    }

    return (
      <div className="grid grid-cols-7 gap-2">
        {days.map((day, idx) => {
          let bgClass = 'bg-neutral-900 border-neutral-800';
          if (day.count === 1) bgClass = 'bg-amber-500/30 border-amber-500/50 text-amber-300';
          if (day.count > 1) bgClass = 'bg-amber-500 border-amber-400 text-neutral-950 font-bold';

          return (
            <div
              key={idx}
              className={`aspect-square rounded-md border flex flex-col items-center justify-center p-1 text-center transition-all ${bgClass}`}
              title={`${day.count} treinos em ${day.label}`}
            >
              <span className="text-[10px] font-mono opacity-60 leading-none">{day.label.split(' ')[0]}</span>
              {day.count > 0 && (
                <span className="text-xs font-bold leading-normal mt-0.5">{day.count}★</span>
              )}
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="flex flex-col gap-6" id="progress_dashboard_main">
      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Streak Counter */}
        <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-5 flex items-center justify-between shadow-lg">
          <div className="flex flex-col">
            <span className="text-xs font-mono text-neutral-400">OFENSIVA ATUAL</span>
            <span className="text-3xl font-display font-bold text-amber-500 flex items-baseline gap-1 mt-1">
              {streakCount} <span className="text-sm font-semibold text-neutral-300">Dias</span>
            </span>
            <span className="text-xs text-neutral-500 mt-1">Consistency over perfection!</span>
          </div>
          <div className="p-3 bg-amber-500/10 text-amber-500 rounded-full border border-amber-500/20">
            <Flame className="w-8 h-8 animate-bounce" />
          </div>
        </div>

        {/* Total Finished Exercises */}
        <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-5 flex items-center justify-between shadow-lg">
          <div className="flex flex-col">
            <span className="text-xs font-mono text-neutral-400">EXERCÍCIOS COMPLETADOS</span>
            <span className="text-3xl font-display font-bold text-neutral-100 flex items-baseline gap-1 mt-1">
              {history.length} <span className="text-sm font-semibold text-neutral-400">Total</span>
            </span>
            <span className="text-xs text-neutral-500 mt-1">Registrados na Living Library</span>
          </div>
          <div className="p-3 bg-emerald-500/10 text-emerald-500 rounded-full border border-emerald-500/20">
            <Award className="w-8 h-8" />
          </div>
        </div>

        {/* Total Hours Practiced */}
        <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-5 flex items-center justify-between shadow-lg">
          <div className="flex flex-col">
            <span className="text-xs font-mono text-neutral-400">TEMPO GASTO EM PRÁTICA</span>
            <span className="text-3xl font-display font-bold text-cyan-400 flex items-baseline gap-1 mt-1">
              {totalMinutes} <span className="text-sm font-semibold text-neutral-400">mín.</span>
            </span>
            <span className="text-xs text-neutral-500 mt-1">Foco e dedicação ativa</span>
          </div>
          <div className="p-3 bg-cyan-500/10 text-cyan-400 rounded-full border border-cyan-500/20">
            <Calendar className="w-8 h-8" />
          </div>
        </div>
      </div>

      {/* Main Stats Charts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Radar Charts (Evoking Skills Expansion) */}
        <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-5 flex flex-col gap-4">
          <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-amber-500" />
              <h3 className="font-display font-semibold text-base text-neutral-200">Radar de Habilidades (Delineado)</h3>
            </div>
            <span className="text-xs font-mono text-neutral-500">Nível 10 - 100</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Drawing Skills Radar */}
            <div className="flex flex-col items-center justify-center">
              <span className="text-xs font-mono font-medium text-neutral-400 mb-2">DRAWING SPECTRUM</span>
              <div className="w-full h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart cx="50%" cy="50%" outerRadius="70%" data={computedDrawing}>
                    <PolarGrid stroke="#262626" />
                    <PolarAngleAxis dataKey="subject" tick={{ fill: '#a3a3a3', fontSize: 9 }} />
                    <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: '#525252' }} />
                    <Radar name="Drawing" dataKey="value" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.35} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Design Skills Radar */}
            <div className="flex flex-col items-center justify-center">
              <span className="text-xs font-mono font-medium text-neutral-400 mb-2">DESIGN SPECTRUM</span>
              <div className="w-full h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart cx="50%" cy="50%" outerRadius="70%" data={computedDesign}>
                    <PolarGrid stroke="#262626" />
                    <PolarAngleAxis dataKey="subject" tick={{ fill: '#a3a3a3', fontSize: 9 }} />
                    <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: '#525252' }} />
                    <Radar name="Design" dataKey="value" stroke="#10b981" fill="#10b981" fillOpacity={0.35} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>

        {/* Category Breakdown & Consistency */}
        <div className="flex flex-col gap-6">
          {/* Consistency Grid */}
          <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-5 flex flex-col gap-4">
            <div className="flex items-center gap-2 border-b border-neutral-800 pb-3">
              <BookOpen className="w-4 h-4 text-amber-500" />
              <h3 className="font-display font-semibold text-base text-neutral-200">Consistência Mensal (28 Dias)</h3>
            </div>
            {renderCalendarHabits()}
            <div className="flex justify-between items-center text-[11px] font-mono mt-1 text-neutral-500">
              <span>Há 4 semanas</span>
              <div className="flex items-center gap-1.5">
                <span>Inativo</span>
                <span className="w-3 h-3 rounded bg-neutral-900 border border-neutral-800 inline-block" />
                <span className="w-3 h-3 rounded bg-amber-500/30 border-amber-500/50 inline-block" />
                <span className="w-3 h-3 rounded bg-amber-500 border-amber-400 inline-block" />
                <span>Ativo</span>
              </div>
              <span>Hoje</span>
            </div>
          </div>

          {/* Simple Breakdown bar chart */}
          <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-5 flex flex-col gap-3">
            <div className="flex items-center gap-2 border-b border-neutral-800 pb-3">
              <Sparkles className="w-4 h-4 text-emerald-500" />
              <h3 className="font-display font-semibold text-base text-neutral-200">Treinos por Módulo</h3>
            </div>

            {history.length === 0 ? (
              <p className="text-xs text-neutral-600 font-mono italic my-4 text-center">Nenhum treino registrado. Escolha um prompt acima para iniciar!</p>
            ) : (
              <div className="w-full h-32">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={categoriesData} layout="vertical" margin={{ left: -15, right: 10, top: 5, bottom: 5 }}>
                    <XAxis type="number" stroke="#525252" fontSize={10} />
                    <YAxis dataKey="name" type="category" stroke="#a3a3a3" fontSize={10} />
                    <Tooltip contentStyle={{ backgroundColor: '#171717', borderColor: '#404040', color: '#fafafa' }} />
                    <Bar dataKey="total" fill="#f59e0b" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
