/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Prompt {
  id: string;
  category: 'live_drawing' | 'study_drawing' | 'design' | 'creativity' | 'surprise';
  type: string; // e.g. "Live Drawing", "Study Drawing: Gesture", "Poster", "Design Exploration"
  title: string;
  description: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  skillsGained: string[];
  timeLimitMinutes: number;
}

export const DRAWING_SKILLS = [
  'Gesture',
  'Anatomy',
  'Perspective',
  'Composition',
  'Value',
  'Environment Design',
  'Character Design'
];

export const DESIGN_SKILLS = [
  'Typography',
  'Layout',
  'Color',
  'Visual Hierarchy',
  'Concept Development',
  'Art Direction'
];

export const STATIC_PROMPTS: Prompt[] = [
  // --- LIVE DRAWING (Fácil, Médio, Difícil) ---
  {
    id: 'ld_1',
    category: 'live_drawing',
    type: 'Live Drawing',
    title: 'Objeto Próximo',
    description: 'Desenhe o objeto físico mais próximo de você neste exato momento, focando apenas nos contornos gerais.',
    difficulty: 'Easy',
    skillsGained: ['Value', 'Composition'],
    timeLimitMinutes: 10
  },
  {
    id: 'ld_2',
    category: 'live_drawing',
    type: 'Live Drawing',
    title: 'Mão em Repouso',
    description: 'Desenhe sua mão não-dominante em uma posição de repouso natural, reparando no espaçamento entre os dedos.',
    difficulty: 'Easy',
    skillsGained: ['Anatomy', 'Gesture'],
    timeLimitMinutes: 15
  },
  {
    id: 'ld_3',
    category: 'live_drawing',
    type: 'Live Drawing',
    title: 'Seu Próprio Pé',
    description: 'Desenhe o seu pé (calçado ou descalço), estudando a forma como o peso é distribuído no calcanhar e metatarsos.',
    difficulty: 'Easy',
    skillsGained: ['Anatomy'],
    timeLimitMinutes: 15
  },
  {
    id: 'ld_4',
    category: 'live_drawing',
    type: 'Live Drawing',
    title: 'Cadeira de Trabalho',
    description: 'Desenhe a cadeira onde você está sentado atualmente. Estude a relação entre o assento e o encosto.',
    difficulty: 'Easy',
    skillsGained: ['Perspective', 'Composition'],
    timeLimitMinutes: 10
  },
  {
    id: 'ld_5',
    category: 'live_drawing',
    type: 'Live Drawing',
    title: 'Caneca Favorita',
    description: 'Desenhe sua caneca ou copo favorito, prestando atenção na elipse da borda superior e na espessura da alça.',
    difficulty: 'Easy',
    skillsGained: ['Value', 'Perspective'],
    timeLimitMinutes: 10
  },
  {
    id: 'ld_6',
    category: 'live_drawing',
    type: 'Live Drawing',
    title: 'Setup de Trabalho',
    description: 'Desenhe seu setup atual de trabalho: monitor, teclado, mouse e objetos adjacentes, prestando atenção na escala relativa.',
    difficulty: 'Medium',
    skillsGained: ['Perspective', 'Composition', 'Layout'],
    timeLimitMinutes: 25
  },
  {
    id: 'ld_7',
    category: 'live_drawing',
    type: 'Live Drawing',
    title: 'Vista da Janela',
    description: 'Desenhe o que você consegue ver através da janela mais próxima. Foque nas camadas de distância (primeiro plano, fundo).',
    difficulty: 'Medium',
    skillsGained: ['Perspective', 'Environment Design'],
    timeLimitMinutes: 20
  },
  {
    id: 'ld_8',
    category: 'live_drawing',
    type: 'Live Drawing',
    title: 'Canto da Sala',
    description: 'Desenhe o canto da sala onde você está. Encontre as três linhas principais de intersecção das paredes e teto/piso.',
    difficulty: 'Medium',
    skillsGained: ['Perspective', 'Composition'],
    timeLimitMinutes: 15
  },
  {
    id: 'ld_9',
    category: 'live_drawing',
    type: 'Live Drawing',
    title: 'Espaço com Formas Geométricas',
    description: 'Redesenhe o espaço à sua volta simplificando absolutamente tudo em cubos, esferas, cilindros e cones puros.',
    difficulty: 'Hard',
    skillsGained: ['Perspective', 'Composition', 'Value'],
    timeLimitMinutes: 20
  },
  {
    id: 'ld_10',
    category: 'live_drawing',
    type: 'Live Drawing',
    title: 'Uso de Reflexo',
    description: 'Desenhe o reflexo de si mesmo ou de sua mesa em uma superfície espelhada ou metálica (como a tela desligada de um celular ou colher).',
    difficulty: 'Hard',
    skillsGained: ['Value', 'Anatomy', 'Composition'],
    timeLimitMinutes: 30
  },
  {
    id: 'ld_11',
    category: 'live_drawing',
    type: 'Live Drawing',
    title: 'Traço Contínuo Sem Olhar',
    description: 'Desenhe o ambiente à sua frente sem tirar a caneta do papel e sem olhar para ele mais do que 10% do tempo.',
    difficulty: 'Hard',
    skillsGained: ['Gesture', 'Value'],
    timeLimitMinutes: 10
  },

  // --- STUDY DRAWING ---
  {
    id: 'sd_1',
    category: 'study_drawing',
    type: 'Study Drawing: Gesture',
    title: 'Poses de Corrida',
    description: 'Force-se a esboçar 10 poses rápidas de corrida (utilize referências mentais ou fotos) em 60 segundos cada, focando na linha de ação.',
    difficulty: 'Medium',
    skillsGained: ['Gesture', 'Anatomy'],
    timeLimitMinutes: 10
  },
  {
    id: 'sd_2',
    category: 'study_drawing',
    type: 'Study Drawing: Anatomy',
    title: 'Foco em Mãos Expressivas',
    description: 'Estude o posicionamento tridimensional dos nós dos dedos desenhando 5 mãos agarrando ou gesticulando no espaço.',
    difficulty: 'Hard',
    skillsGained: ['Anatomy', 'Character Design'],
    timeLimitMinutes: 20
  },
  {
    id: 'sd_3',
    category: 'study_drawing',
    type: 'Study Drawing: Perspective',
    title: 'Perspectiva com Dois Pontos de Fuga',
    description: 'Desenhe um cruzamento de rua imaginário usando uma grade rígida com dois pontos de fuga perfeitamente definidos.',
    difficulty: 'Hard',
    skillsGained: ['Perspective', 'Environment Design'],
    timeLimitMinutes: 25
  },
  {
    id: 'sd_4',
    category: 'study_drawing',
    type: 'Study Drawing: Cinema',
    title: 'Thumbnails de Composição do Cinema',
    description: 'Escolha e esboce rapidamente a estrutura de valor de 3 frames memoráveis de filmes renomados em caixas de 16:9.',
    difficulty: 'Medium',
    skillsGained: ['Composition', 'Value'],
    timeLimitMinutes: 15
  },

  // --- CREATIVITY CHALLENGE ---
  {
    id: 'cc_1',
    category: 'creativity',
    type: 'Creativity Challenge',
    title: 'Rei dos Ratos do Lixão',
    description: 'Combine os termos: Rato + Rei + Lixão. Desenhe ou esboce conceitualmente esse personagem improvável em seu trono de sucata.',
    difficulty: 'Medium',
    skillsGained: ['Character Design', 'Concept Development'],
    timeLimitMinutes: 20
  },
  {
    id: 'cc_2',
    category: 'creativity',
    type: 'Creativity Challenge',
    title: 'Baleia Arborícola em Migração',
    description: 'Imagine uma espécie de baleia gigante que vive no topo de florestas colossais e precisa migrar devido a seca das árvores.',
    difficulty: 'Hard',
    skillsGained: ['Environment Design', 'Concept Development'],
    timeLimitMinutes: 30
  },
  {
    id: 'cc_3',
    category: 'creativity',
    type: 'Creativity Challenge',
    title: 'Espada da Floresta Nebulosa',
    description: 'Crie o artefato: Uma espada sagrada consumida pelas lianas e névoa viva da floresta, imbuída de runas luminescentes.',
    difficulty: 'Medium',
    skillsGained: ['Character Design', 'Concept Development'],
    timeLimitMinutes: 15
  },
  {
    id: 'cc_4',
    category: 'creativity',
    type: 'Creativity Challenge',
    title: 'Festival dos Cogumelos Luminosos',
    description: 'Desenhe ou planeje a cena de um evento místico: O vilarejo subterrâneo celebrando a colheita anual de fungos radioativos.',
    difficulty: 'Hard',
    skillsGained: ['Environment Design', 'Composition', 'Color'],
    timeLimitMinutes: 25
  },

  // --- DESIGN (Poster, Identity, Exploration) ---
  {
    id: 'de_1',
    category: 'design',
    type: 'Poster Challenge',
    title: 'Poster de Música em Estilo Swiss',
    description: 'Crie o layout de um poster de música eletrônica aplicando o estilo internacional suíço clássico: grid assimétrico de 4 colunas, fontes sans-serif bold pesadas e alto contraste funcional.',
    difficulty: 'Medium',
    skillsGained: ['Layout', 'Typography', 'Visual Hierarchy'],
    timeLimitMinutes: 20
  },
  {
    id: 'de_2',
    category: 'design',
    type: 'Design Exploration',
    title: 'Brutalisme Urbano Sem Imagem',
    description: 'Desenhe ou esboce uma identidade visual de arquitetura usando tipografia gigante esticada, grids quebrados de forma intencional e sem nenhuma imagem ou ilustração.',
    difficulty: 'Hard',
    skillsGained: ['Typography', 'Layout', 'Visual Hierarchy', 'Art Direction'],
    timeLimitMinutes: 25
  },
  {
    id: 'de_3',
    category: 'design',
    type: 'Identity Challenge',
    title: 'Branding: Loja Subaquática de Relíquias',
    description: 'Desenhe logotipos, paleta de cores e tipografias recomendadas para uma luxuosa boutique fictícia submersa no atlântico.',
    difficulty: 'Medium',
    skillsGained: ['Color', 'Typography', 'Concept Development'],
    timeLimitMinutes: 20
  },
  {
    id: 'de_4',
    category: 'design',
    type: 'UI Concept',
    title: 'Interface de Nave Espacial Retro-futuro',
    description: 'Desenhe um dashboard com mostradores, linhas de grade pretas e vetores verdes luminescentes no estilo dos computadores dos anos 80.',
    difficulty: 'Hard',
    skillsGained: ['Layout', 'Visual Hierarchy', 'Concept Development'],
    timeLimitMinutes: 30
  }
];

export interface UnifiedChallengeSet {
  theme: string;
  drawingPrompt: string;
  studyPrompt: string;
  designPrompt: string;
  skillsInvolved: string[];
  suggestedTime: string;
}

export const SURPRISE_ME_THEMES: UnifiedChallengeSet[] = [
  {
    theme: 'A Grande Névoa',
    drawingPrompt: 'Desenhe "Criaturas da Névoa" que utilizam longos apêndices para coletar orvalho.',
    studyPrompt: 'Esboce 10 poses rápidas de exploradores rastejando na névoa tóxica para coletar amostras.',
    designPrompt: 'Desenhe um Poster de Alerta Público oficial avisando sobre o avanço da Grande Névoa no distrito urbano.',
    skillsInvolved: ['Character Design', 'Gesture', 'Layout', 'Concept Development'],
    suggestedTime: '60 min no total'
  },
  {
    theme: 'Festival de Cogumelos Luminosos',
    drawingPrompt: 'Esboce um mercado flutuante subterrâneo onde fungos emitem bioluminescência roxa vibrante.',
    studyPrompt: 'Pratique 5 poses de personagens sentados ou transportando cestos pesados de colheita.',
    designPrompt: 'Projete uma série editorial de 3 thumbnails de capas de guias turísticos para viajantes do mundo subterrâneo.',
    skillsInvolved: ['Environment Design', 'Anatomy', 'Layout', 'Concept Development', 'Color'],
    suggestedTime: '50 min no total'
  },
  {
    theme: 'O Povo das Nuvens',
    drawingPrompt: 'Desenhe moinhas flutuantes com hélices de tecido capturando vento em pontes suspensas.',
    studyPrompt: 'Esboce perspectivas de escadarias espirais infinitas ancoradas em nuvens colossais.',
    designPrompt: 'Desenhe a identidade visual minimalista (logotipo geométrico circular) para a Organização dos Navegadores Celestes.',
    skillsInvolved: ['Environment Design', 'Perspective', 'Typography', 'Art Direction'],
    suggestedTime: '65 min no total'
  }
];
