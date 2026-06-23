/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  Sparkles,
  RotateCcw,
  CheckCircle,
  Clock,
  Play,
  Square,
  Flame,
  BookOpen,
  Sliders,
  Award,
  Book,
  Camera,
  Layers,
  Palette,
  Compass,
  Zap,
  Info
} from 'lucide-react';

import { STATIC_PROMPTS, SURPRISE_ME_THEMES, Prompt, UnifiedChallengeSet } from './data/promptsData';
import { CompletedPractice } from './types';
import ImageStudio from './components/ImageStudio';
import ProgressDashboard from './components/ProgressDashboard';
import LivingLibrary from './components/LivingLibrary';

const STREAK_KEY = 'creative_companion_streak';
const HISTORY_KEY = 'creative_companion_history';
const LAST_DATE_KEY = 'creative_companion_last_date';

export default function App() {
  // Navigation / Tabs
  const [activeTab, setActiveTab] = useState<'practice' | 'library' | 'dashboard' | 'studio'>('practice');

  // Generator Configurations
  const [selectedCategory, setSelectedCategory] = useState<'live_drawing' | 'study_drawing' | 'design' | 'creativity' | 'surprise'>('live_drawing');
  const [selectedDifficulty, setSelectedDifficulty] = useState<'All' | 'Easy' | 'Medium' | 'Hard'>('All');
  const [isSmartGeneration, setIsSmartGeneration] = useState(false);
  const [generationLoading, setGenerationLoading] = useState(false);

  // Active Challenge States
  const [activePrompt, setActivePrompt] = useState<Prompt | null>(null);
  const [activeSurpriseSet, setActiveSurpriseSet] = useState<UnifiedChallengeSet | null>(null);

  // Workspace Deliverables
  const [userDrawing, setUserDrawing] = useState<string>('');
  const [aiReference, setAiReference] = useState<string>('');
  const [userNotes, setUserNotes] = useState<string>('');
  const [timeSpent, setTimeSpent] = useState<number>(0);

  // Timer States
  const [timerActive, setTimerActive] = useState<boolean>(false);
  const [timerSecondsLeft, setTimerSecondsLeft] = useState<number>(0);
  const [timerInitialSeconds, setTimerInitialSeconds] = useState<number>(0);
  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // User History & Progression (synced with LocalStorage)
  const [history, setHistory] = useState<CompletedPractice[]>([]);
  const [streakCount, setStreakCount] = useState<number>(1);

  // Load persistence states on startup
  useEffect(() => {
    const cachedHistory = localStorage.getItem(HISTORY_KEY);
    if (cachedHistory) {
      try {
        setHistory(JSON.parse(cachedHistory));
      } catch (err) {
        console.error('Error loading history cache:', err);
      }
    }

    const cachedStreak = localStorage.getItem(STREAK_KEY);
    if (cachedStreak) {
      setStreakCount(parseInt(cachedStreak, 10));
    }

    // Set first practice block as standard
    generatePromptOffline();
  }, []);

  // Sync history to localStorage when changed
  useEffect(() => {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
  }, [history]);

  // Handle active countdown timer ticking
  useEffect(() => {
    if (timerActive && timerSecondsLeft > 0) {
      timerIntervalRef.current = setInterval(() => {
        setTimerSecondsLeft((prev) => {
          if (prev <= 1) {
            setTimerActive(false);
            if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
            alert('Tempo finalizado! Hora de registrar sua prática na biblioteca.');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
      }
    }

    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    };
  }, [timerActive, timerSecondsLeft]);

  // Active Practice Category Prompt offline generator fallback
  const generatePromptOffline = () => {
    if (selectedCategory === 'surprise') {
      const idx = Math.floor(Math.random() * SURPRISE_ME_THEMES.length);
      const selectedSet = SURPRISE_ME_THEMES[idx];
      setActiveSurpriseSet(selectedSet);
      setActivePrompt(null);
      resetActiveWorkspace(60); // 60 minutes default for surprise combo
      return;
    }

    const candidates = STATIC_PROMPTS.filter((p) => {
      const matchesCat = p.category === selectedCategory;
      const matchesDiff = selectedDifficulty === 'All' || p.difficulty === selectedDifficulty;
      return matchesCat && matchesDiff;
    });

    const activeList = candidates.length > 0 ? candidates : STATIC_PROMPTS.filter(p => p.category === selectedCategory);
    const chosen = activeList[Math.floor(Math.random() * activeList.length)];

    setActivePrompt(chosen);
    setActiveSurpriseSet(null);
    resetActiveWorkspace(chosen.timeLimitMinutes);
  };

  // Triggers Gemini AI / Smart Prompt Generation
  const handleSmartGenerate = async () => {
    if (selectedCategory === 'surprise') {
      // Surprise combo pulls directly from static combinations
      generatePromptOffline();
      return;
    }

    setGenerationLoading(true);
    try {
      // Gather current under-developed drawing or design skills
      const currentSkills = (selectedCategory === 'live_drawing' || selectedCategory === 'study_drawing')
        ? ['Gesture', 'Anatomy', 'Perspective', 'Composition', 'Value']
        : ['Typography', 'Layout', 'Color', 'Visual Hierarchy'];

      const response = await fetch('/api/prompts/generate-smart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category: selectedCategory,
          currentSkills,
          difficulty: selectedDifficulty === 'All' ? 'Medium' : selectedDifficulty
        }),
      });

      const resData = await response.json();
      if (resData.success && resData.prompt) {
        setActivePrompt(resData.prompt);
        setActiveSurpriseSet(null);
        resetActiveWorkspace(resData.prompt.timeLimitMinutes);
      } else {
        // Safe fallback
        console.warn('AI offline prompt fallback triggered.');
        generatePromptOffline();
      }
    } catch (err) {
      console.error(err);
      generatePromptOffline();
    } finally {
      setGenerationLoading(false);
    }
  };

  const resetActiveWorkspace = (timeLimitMinutes: number) => {
    setUserDrawing('');
    setAiReference('');
    setUserNotes('');
    setTimerActive(false);
    setTimerSecondsLeft(timeLimitMinutes * 60);
    setTimerInitialSeconds(timeLimitMinutes * 60);
    setTimeSpent(timeLimitMinutes);
  };

  // Manage Timer commands
  const startTimer = () => setTimerActive(true);
  const pauseTimer = () => setTimerActive(false);
  const resetTimer = () => {
    setTimerActive(false);
    setTimerSecondsLeft(timerInitialSeconds);
  };

  // Format timer timestamp displays (mm:ss)
  const formatTime = (secs: number) => {
    const minutes = Math.floor(secs / 60);
    const seconds = secs % 60;
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  // User Save/Commit Completed Practice (Record -> Evolve)
  const handleCompletePractice = () => {
    if (!activePrompt && !activeSurpriseSet) return;

    // Estimate realistic practice duration spent
    const elapsedSeconds = timerInitialSeconds - timerSecondsLeft;
    const computedSpentMin = Math.max(1, Math.round(elapsedSeconds / 60));

    const item: CompletedPractice = {
      id: 'completion_' + Date.now(),
      promptId: activePrompt ? activePrompt.id : 'surprise_' + Date.now(),
      category: selectedCategory,
      type: activePrompt ? activePrompt.type : 'Surprise Combo Set',
      title: activePrompt ? activePrompt.title : `Desafio Combo: ${activeSurpriseSet?.theme}`,
      description: activePrompt ? activePrompt.description : `${activeSurpriseSet?.drawingPrompt}\n${activeSurpriseSet?.designPrompt}`,
      difficulty: activePrompt ? activePrompt.difficulty : 'Hard',
      skillsGained: activePrompt ? activePrompt.skillsGained : (activeSurpriseSet?.skillsInvolved || ['Concept Development']),
      timeSpentMinutes: computedSpentMin > 0 ? computedSpentMin : (activePrompt ? activePrompt.timeLimitMinutes : 45),
      completedAt: new Date().toISOString(),
      userDrawingUrl: userDrawing || undefined,
      aiReferenceUrl: aiReference || undefined,
      userNotes: userNotes.trim() ? userNotes : undefined
    };

    // Update streak tracking rules
    updateConsistencyStreaks();

    // Commit to state history lists
    setHistory((prev) => [item, ...prev]);

    // Go display the gallery library to celebrate practice completions!
    setActiveTab('library');

    // Notify success
    alert('Parabéns! Prática registrada com sucesso na sua biblioteca viva de evolução.');
  };

  const updateConsistencyStreaks = () => {
    const todayStr = new Date().toISOString().split('T')[0];
    const lastActive = localStorage.getItem(LAST_DATE_KEY);

    if (lastActive) {
      if (lastActive === todayStr) {
        // already committed today, keep streak
      } else {
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayStr = yesterday.toISOString().split('T')[0];

        if (lastActive === yesterdayStr) {
          // consecutive day! Increase streak
          const newStreak = streakCount + 1;
          setStreakCount(newStreak);
          localStorage.setItem(STREAK_KEY, newStreak.toString());
        } else {
          // broke streak. Reset back to 1
          setStreakCount(1);
          localStorage.setItem(STREAK_KEY, '1');
        }
      }
    } else {
      setStreakCount(1);
      localStorage.setItem(STREAK_KEY, '1');
    }

    localStorage.setItem(LAST_DATE_KEY, todayStr);
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 flex flex-col font-sans selection:bg-amber-500 selection:text-neutral-950">
      {/* Sleek Minimalist Main Header Row */}
      <header className="bg-neutral-900 border-b border-neutral-800 sticky top-0 z-40 px-4 py-4 md:px-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          
          {/* Logo Brand Title */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500 flex items-center justify-center text-neutral-950 shadow-md">
              <Compass className="w-6 h-6 animate-spin-slow" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-display font-bold text-lg md:text-xl tracking-tight text-neutral-100">
                  Creative Practice Companion
                </h1>
                <span className="text-[10px] font-mono uppercase bg-neutral-800 text-neutral-400 px-2 py-0.5 rounded border border-neutral-700">
                  Ativo
                </span>
              </div>
              <p className="text-xs text-neutral-400 font-mono">
                Treine sem overthinking. Prática consistente &gt; Inspiração passiva.
              </p>
            </div>
          </div>

          {/* Navigation Tab selection menu */}
          <div className="flex items-center gap-1 bg-neutral-950 p-1 rounded-xl border border-neutral-800">
            <button
              onClick={() => setActiveTab('practice')}
              className={`px-4 py-1.5 rounded-lg text-xs md:text-sm font-semibold transition-all flex items-center gap-2 cursor-pointer ${
                activeTab === 'practice'
                  ? 'bg-amber-500 text-neutral-950 font-bold shadow-md'
                  : 'text-neutral-400 hover:text-neutral-200'
              }`}
              id="tab_practice"
            >
              <Compass className="w-4 h-4" />
              <span>Rotina Diária</span>
            </button>

            <button
              onClick={() => setActiveTab('library')}
              className={`px-4 py-1.5 rounded-lg text-xs md:text-sm font-semibold transition-all flex items-center gap-2 cursor-pointer ${
                activeTab === 'library'
                  ? 'bg-amber-500 text-neutral-950 font-bold shadow-md'
                  : 'text-neutral-400 hover:text-neutral-200'
              }`}
              id="tab_library"
            >
              <BookOpen className="w-4 h-4" />
              <span>Living Library ({history.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('dashboard')}
              className={`px-4 py-1.5 rounded-lg text-xs md:text-sm font-semibold transition-all flex items-center gap-2 cursor-pointer ${
                activeTab === 'dashboard'
                  ? 'bg-amber-500 text-neutral-950 font-bold shadow-md'
                  : 'text-neutral-400 hover:text-neutral-200'
              }`}
              id="tab_dashboard"
            >
              <Award className="w-4 h-4" />
              <span>Evolução</span>
            </button>

            <button
              onClick={() => setActiveTab('studio')}
              className={`px-4 py-1.5 rounded-lg text-xs md:text-sm font-semibold transition-all flex items-center gap-2 cursor-pointer ${
                activeTab === 'studio'
                  ? 'bg-amber-500 text-neutral-950 font-bold shadow-md'
                  : 'text-neutral-400 hover:text-neutral-200'
              }`}
              id="tab_studio"
            >
              <Camera className="w-4 h-4" />
              <span>Studio IA</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Body container */}
      <main className="flex-1 w-full max-w-7xl mx-auto p-4 md:p-8">
        
        {/* TAB 1: GENERATE & PRACTICE WORKSPACE */}
        {activeTab === 'practice' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Left Control Column: Prompt generator options (Generate) */}
            <div className="lg:col-span-5 flex flex-col gap-6">
              
              {/* Routine config Card */}
              <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5 shadow-xl flex flex-col gap-5">
                <div className="flex items-center gap-2 border-b border-neutral-800 pb-3">
                  <Sliders className="w-4 h-4 text-amber-500" />
                  <h2 className="font-display font-semibold text-neutral-200">Escolha seu Foco Criativo</h2>
                </div>

                {/* Categories selector */}
                <div className="flex flex-col gap-2">
                  <span className="text-xs font-mono text-neutral-400 block mb-1">MÓDULO DE PRÁTICA:</span>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => { setSelectedCategory('live_drawing'); }}
                      className={`text-left p-3 rounded-xl border flex flex-col justify-between transition-all cursor-pointer ${
                        selectedCategory === 'live_drawing'
                          ? 'border-amber-500 bg-amber-500/10 text-white'
                          : 'border-neutral-800 bg-neutral-950/50 text-neutral-400 hover:border-neutral-700'
                      }`}
                      id="btn_cat_live_drawing"
                    >
                      <Camera className="w-5 h-5 mb-2 text-amber-500" />
                      <div className="text-sm font-bold">Desenho ao Vivo</div>
                      <span className="text-[10px] text-neutral-500">Observação Real</span>
                    </button>

                    <button
                      onClick={() => { setSelectedCategory('study_drawing'); }}
                      className={`text-left p-3 rounded-xl border flex flex-col justify-between transition-all cursor-pointer ${
                        selectedCategory === 'study_drawing'
                          ? 'border-amber-500 bg-amber-500/10 text-white'
                          : 'border-neutral-800 bg-neutral-950/50 text-neutral-400 hover:border-neutral-700'
                      }`}
                      id="btn_cat_study_drawing"
                    >
                      <Palette className="w-5 h-5 mb-2 text-amber-500" />
                      <div className="text-sm font-bold">Estudo Técnico</div>
                      <span className="text-[10px] text-neutral-500">Anat., Gesto, Persp.</span>
                    </button>

                    <button
                      onClick={() => { setSelectedCategory('design'); }}
                      className={`text-left p-3 rounded-xl border flex flex-col justify-between transition-all cursor-pointer ${
                        selectedCategory === 'design'
                          ? 'border-amber-500 bg-amber-500/10 text-white'
                          : 'border-neutral-800 bg-neutral-950/50 text-neutral-400 hover:border-neutral-700'
                      }`}
                      id="btn_cat_design"
                    >
                      <Layers className="w-5 h-5 mb-2 text-teal-400" />
                      <div className="text-sm font-bold">Design / Posters</div>
                      <span className="text-[10px] text-neutral-500">Identidade, Grid</span>
                    </button>

                    <button
                      onClick={() => { setSelectedCategory('creativity'); }}
                      className={`text-left p-3 rounded-xl border flex flex-col justify-between transition-all cursor-pointer ${
                        selectedCategory === 'creativity'
                          ? 'border-amber-500 bg-amber-500/10 text-white'
                          : 'border-neutral-800 bg-neutral-950/50 text-neutral-400 hover:border-neutral-700'
                      }`}
                      id="btn_cat_creativity"
                    >
                      <Zap className="w-5 h-5 mb-2 text-yellow-400" />
                      <div className="text-sm font-bold">Criatividade</div>
                      <span className="text-[10px] text-neutral-500">Combos Narrativos</span>
                    </button>

                    <button
                      onClick={() => { setSelectedCategory('surprise'); }}
                      className={`col-span-2 text-left p-3 rounded-xl border flex flex-col justify-between transition-all cursor-pointer ${
                        selectedCategory === 'surprise'
                          ? 'border-amber-500 bg-amber-500/10 text-white'
                          : 'border-neutral-800 bg-neutral-950/50 text-neutral-400 hover:border-neutral-700'
                      }`}
                      id="btn_cat_surprise"
                    >
                      <div className="flex items-center justify-between w-full">
                        <div className="text-sm font-bold">Surprise Me! (Combo Multi-Foco)</div>
                        <Sparkles className="w-5 h-5 text-indigo-400 animate-pulse" />
                      </div>
                      <span className="text-[10px] text-neutral-500 mt-1">Gera uma rotina híbrida unificada com todas as disciplinas</span>
                    </button>
                  </div>
                </div>

                {/* Difficulty Filters */}
                {selectedCategory !== 'surprise' && (
                  <div>
                    <span className="text-xs font-mono text-neutral-400 block mb-2">FILTRAR DIFICULDADE:</span>
                    <div className="flex items-center gap-1.5 bg-neutral-950 p-1 rounded-lg border border-neutral-800">
                      {(['All', 'Easy', 'Medium', 'Hard'] as const).map((diff) => (
                        <button
                          key={diff}
                          onClick={() => setSelectedDifficulty(diff)}
                          className={`flex-1 py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                            selectedDifficulty === diff
                              ? 'bg-neutral-800 text-neutral-100 font-bold border border-neutral-700'
                              : 'text-neutral-500 hover:text-neutral-300'
                          }`}
                          id={`btn_diff_${diff}`}
                        >
                          {diff === 'All' ? 'Todas' : diff}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* AI Generation Toggle checkbox */}
                {selectedCategory !== 'surprise' && (
                  <label className="flex items-center gap-2.5 bg-neutral-950/50 p-3 rounded-xl border border-neutral-800/80 cursor-pointer hover:border-neutral-700 transition-colors">
                    <input
                      type="checkbox"
                      checked={isSmartGeneration}
                      onChange={(e) => setIsSmartGeneration(e.target.checked)}
                      className="w-4 h-4 rounded text-amber-500 accent-amber-500 border-neutral-800"
                      id="checkbox_smart_prompt"
                    />
                    <div>
                      <div className="text-xs font-bold text-neutral-200">Usar Inteligência Artificial Gemini</div>
                      <p className="text-[10px] text-neutral-500">Gera prompts sob demanda focados em seus pontos fracos.</p>
                    </div>
                  </label>
                )}

                {/* Submit Action Button */}
                <button
                  onClick={isSmartGeneration ? handleSmartGenerate : generatePromptOffline}
                  disabled={generationLoading}
                  className="w-full bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-neutral-950 font-bold py-3 px-4 rounded-xl text-sm flex items-center justify-center gap-2 transition-all shadow-lg active:scale-98 cursor-pointer"
                  id="btn_generate_target"
                >
                  {generationLoading ? (
                    <RotateCcw className="w-5 h-5 animate-spin" />
                  ) : (
                    <Sparkles className="w-5 h-5" />
                  )}
                  <span>
                    {isSmartGeneration 
                      ? 'Requisitar Exercício do Gemini AI' 
                      : (selectedCategory === 'surprise' ? 'Definir Combo Surpresa' : 'Gerar Próximo Desafio')}
                  </span>
                </button>
              </div>

              {/* Progress Summary overview widget */}
              <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5 shadow-lg flex items-center justify-between gap-4">
                <div className="flex flex-col">
                  <span className="text-xs font-mono text-neutral-400">OFENSIVA DIÁRIA ATUAL</span>
                  <div className="flex items-center gap-2 mt-1">
                    <Flame className="w-5 h-5 text-amber-500" />
                    <span className="text-2xl font-display font-black text-neutral-100">{streakCount} Dias</span>
                  </div>
                  <span className="text-[10px] text-neutral-500 font-mono mt-1">Mantenha a consistência de treino!</span>
                </div>
                <div className="h-10 w-px bg-neutral-800" />
                <div className="flex flex-col">
                  <span className="text-xs font-mono text-neutral-400">PRÁTICAS REGISTRADAS</span>
                  <span className="text-2xl font-display font-black text-neutral-100 mt-1">{history.length}</span>
                </div>
              </div>
            </div>

            {/* Right Display column: Current Prompt + Sketch Workspace */}
            <div className="lg:col-span-7 flex flex-col gap-6">
              
              {/* Task Details Card (Complete) */}
              <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6 shadow-xl flex flex-col justify-between relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 rounded-full blur-2xl pointer-events-none" />

                <div>
                  {/* Category + Type Tags Header */}
                  <div className="flex items-center justify-between border-b border-neutral-800/80 pb-3 mb-4">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono text-amber-500 font-bold uppercase">
                        {activePrompt ? activePrompt.type : 'Combo Surpresa Multi-Foco'}
                      </span>
                      {activePrompt && (
                        <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-bold ${
                          activePrompt.difficulty === 'Hard' ? 'bg-red-500/15 text-red-400 border border-red-500/20' :
                          activePrompt.difficulty === 'Medium' ? 'bg-amber-500/15 text-amber-400 border border-amber-500/20' :
                          'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20'
                        }`}>
                          {activePrompt.difficulty}
                        </span>
                      )}
                    </div>

                    <div className="text-xs font-mono text-neutral-500 flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{activePrompt ? `${activePrompt.timeLimitMinutes} min` : '60 min'}</span>
                    </div>
                  </div>

                  {/* Active Prompt Info */}
                  {activePrompt ? (
                    <div>
                      <h3 className="font-display font-extrabold text-xl md:text-2xl text-neutral-100 mb-2.5">
                        {activePrompt.title}
                      </h3>
                      <p className="text-sm dark:text-neutral-300 leading-relaxed max-w-2xl text-neutral-400">
                        {activePrompt.description}
                      </p>

                      {/* Display targeted skills upgraded */}
                      <div className="flex flex-wrap gap-1.5 mt-4">
                        {activePrompt.skillsGained.map((skill) => (
                          <span
                            key={skill}
                            className="bg-neutral-950 text-neutral-300 font-mono text-[10px] uppercase px-2.5 py-1 rounded-md border border-neutral-800 flex items-center gap-1"
                          >
                            <Award className="w-3.5 h-3.5 text-amber-500" />
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  ) : activeSurpriseSet ? (
                    <div className="flex flex-col gap-4">
                      <div>
                        <span className="text-xs font-mono text-emerald-400 font-bold">TEMA UNIFICADO:</span>
                        <h3 className="font-display font-extrabold text-xl md:text-2xl text-neutral-100">
                          {activeSurpriseSet.theme}
                        </h3>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-neutral-950 p-4 rounded-xl border border-neutral-800">
                        <div>
                          <div className="text-xs font-mono text-amber-500 font-bold flex items-center gap-1">
                            <span className="w-1.5 h-1.5 bg-amber-500 rounded-full" />
                            EXERCÍCIO DE DESENHO
                          </div>
                          <p className="text-xs text-neutral-300 mt-1 leading-relaxed">
                            {activeSurpriseSet.drawingPrompt}
                          </p>
                        </div>

                        <div>
                          <div className="text-xs font-mono text-teal-400 font-bold flex items-center gap-1">
                            <span className="w-1.5 h-1.5 bg-teal-400 rounded-full" />
                            EXERCÍCIO DE DESIGN
                          </div>
                          <p className="text-xs text-neutral-300 mt-1 leading-relaxed">
                            {activeSurpriseSet.designPrompt}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        {activeSurpriseSet.skillsInvolved.map((skill) => (
                          <span
                            key={skill}
                            className="bg-neutral-900 text-neutral-300 font-mono text-[10px] px-2 py-0.5 rounded border border-neutral-800 flex items-center gap-1"
                          >
                            <Award className="w-3 h-3 text-amber-500" />
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-6 text-neutral-500">
                      Gerando exercício...
                    </div>
                  )}
                </div>

                {/* Workout Clock Timer controls bar (Create) */}
                <div className="mt-6 border-t border-neutral-800/80 pt-5 flex flex-col sm:flex-row items-center justify-between gap-4">
                  
                  <div className="flex items-center gap-3">
                    <div className={`p-2.5 rounded-xl border flex items-center justify-center ${
                      timerActive ? 'bg-amber-500/10 border-amber-500/30 text-amber-500 animate-timer-pulse' : 'bg-neutral-950 border-neutral-800 text-neutral-400'
                    }`}>
                      <Clock className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="text-[10px] font-mono text-neutral-500 block">CRONÔMETRO DE ENTRADA:</span>
                      <span className="text-xl font-mono p-0 font-bold text-neutral-200">
                        {formatTime(timerSecondsLeft)}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {/* Play / Pause button */}
                    {!timerActive ? (
                      <button
                        onClick={startTimer}
                        className="bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 shadow"
                        id="btn_play_timer"
                      >
                        <Play className="w-3.5 h-3.5 fill-neutral-950" />
                        <span>Iniciar Cronômetro</span>
                      </button>
                    ) : (
                      <button
                        onClick={pauseTimer}
                        className="bg-neutral-800 hover:bg-neutral-700 text-neutral-200 border border-neutral-700 font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 shadow animate-pulse"
                        id="btn_pause_timer"
                      >
                        <Square className="w-3.5 h-3.5 fill-neutral-200" />
                        <span>Pausar</span>
                      </button>
                    )}

                    <button
                      onClick={resetTimer}
                      className="bg-neutral-950 hover:bg-neutral-900 border border-neutral-800 text-neutral-400 p-2 rounded-xl text-xs transition-colors"
                      id="btn_reset_timer"
                      title="Reiniciar tempo"
                    >
                      <RotateCcw className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              {aiReference && (
                <div className="flex justify-end">
                  <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/5 px-2 py-0.5 rounded border border-emerald-500/20">
                    ★ Referência IA anexada
                  </span>
                </div>
              )}

              {/* OPTIONAL AI IMAGE REFERENCE AREA */}
              {activePrompt && (
                <ImageStudio
                  initialPromptText={activePrompt.title + ', artist rendering masterclass draft sketch'}
                  onAttachReference={(url) => {
                    setAiReference(url);
                  }}
                />
              )}

              {/* PRACTICE RECORD SUBMIT CARD (Record & Evolve) */}
              <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5 shadow-xl flex flex-col gap-4">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-mono text-amber-500">RODADA FINAL:</span>
                  <p className="text-neutral-400 text-xs">Adicione suas observações, desafios que enfrentou ou o que aprendeu.</p>
                </div>

                <div>
                  <textarea
                    id="user_notes"
                    value={userNotes}
                    onChange={(e) => setUserNotes(e.target.value)}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-lg p-3 text-sm text-neutral-200 placeholder-neutral-600 focus:outline-none focus:border-amber-500 resize-none h-18"
                    placeholder="Ex: Tive dificuldade em ajustar a elipse da caneca. Na terceira tentativa usei linhas de grade..."
                  />
                </div>

                <div className="flex justify-end">
                  <button
                    onClick={handleCompletePractice}
                    className="bg-emerald-600 hover:bg-emerald-500 text-neutral-100 font-bold px-6 py-3 rounded-xl text-sm flex items-center gap-2 shadow-lg active:scale-98 transition-all"
                    id="btn_record_completion"
                  >
                    <CheckCircle className="w-5 h-5" />
                    <span>Concluir e Registrar Prática</span>
                  </button>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* TAB 2: PORTFOLIO LIBRARY GALLERY */}
        {activeTab === 'library' && (
          <div className="flex flex-col gap-6">
            <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
              <div>
                <h2 className="font-display font-extrabold text-2xl text-neutral-100">
                  Sua Living Library
                </h2>
                <p className="text-xs text-neutral-500 font-mono mt-0.5">
                  Visualização organizada e portfólio físico-digital dos seus treinos consistentes.
                </p>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-xs font-mono text-neutral-400">Total de Estudos:</span>
                <span className="text-sm font-mono font-bold bg-neutral-900 px-3 py-1 border border-neutral-800 rounded-lg text-amber-500">
                  {history.length}
                </span>
              </div>
            </div>

            <LivingLibrary history={history} />
          </div>
        )}

        {/* TAB 3: STATISTICS & DATA VISUALIZATION TAB */}
        {activeTab === 'dashboard' && (
          <div className="flex flex-col gap-6">
            <div className="border-b border-neutral-800 pb-3">
              <h2 className="font-display font-extrabold text-2xl text-neutral-100">
                Evolução de Habilidades
              </h2>
              <p className="text-xs text-neutral-500 font-mono mt-0.5">
                Rastreamento dinâmico de repertório criativo expandido através do loop diário de prática.
              </p>
            </div>

            <ProgressDashboard history={history} streakCount={streakCount} />
          </div>
        )}

        {/* TAB 4: INDEPENDENT IMAGENS GENERATOR & STUDIO */}
        {activeTab === 'studio' && (
          <div className="flex flex-col gap-6">
            <div className="border-b border-neutral-800 pb-3">
              <h2 className="font-display font-extrabold text-2xl text-neutral-100">
                Studio de Geração &amp; Edição Visual IA
              </h2>
              <p className="text-xs text-neutral-500 font-mono mt-0.5">
                Crie composições conceituais ou edite referências visuais para servirem de base a seus traços físicos de desenho e design.
              </p>
            </div>

            <ImageStudio
              initialPromptText="Esboço de natureza mística, árvore colossal flutuando no espaço, estilo grafite e lápis de carvão"
              onAttachReference={(url) => {
                setUserDrawing(url);
                alert('Imagem vinculada com sucesso ao seu rascunho de treino! Agora você pode voltar para a aba de Rotina Diária e visualizá-la.');
              }}
            />
          </div>
        )}

      </main>

      {/* Aesthetic humbler footer block */}
      <footer className="bg-neutral-900 border-t border-neutral-800 mt-12 py-6 text-center text-xs text-neutral-600 font-mono">
        <p>Creative Practice Companion — Desenvolvido de fã para artista.</p>
        <p className="mt-1">Nenhum pixel de inteligência substitui o toque e a presença do grafite no papel.</p>
      </footer>
    </div>
  );
}
