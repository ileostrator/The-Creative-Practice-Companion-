/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Sparkles, Edit3, Image as ImageIcon, Loader2, RefreshCw, AlertCircle, Check, HelpCircle } from 'lucide-react';

interface ImageStudioProps {
  onAttachReference: (url: string) => void;
  initialPromptText?: string;
  themeColor?: string;
}

export default function ImageStudio({ onAttachReference, initialPromptText = '', themeColor = 'amber' }: ImageStudioProps) {
  const [prompt, setPrompt] = useState(initialPromptText);
  const [editInstruction, setEditInstruction] = useState('');
  const [loading, setLoading] = useState(false);
  const [generatedImg, setGeneratedImg] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [attachmentSuccess, setAttachmentSuccess] = useState(false);

  // Generates new reference image from scratch
  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setLoading(true);
    setErrorMessage(null);
    setAttachmentSuccess(false);

    try {
      const response = await fetch('/api/image/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt }),
      });
      const data = await response.json();

      if (data.success && data.imageBase64) {
        setGeneratedImg(data.imageBase64);
      } else {
        setErrorMessage(data.error || 'Não foi possível gerar a arte. Usando renderizadores estilísticos fallback.');
        // Generate a visual canvas-fallback
        generateFallbackRefImg();
      }
    } catch (err: any) {
      console.error(err);
      setErrorMessage('Erro de comunicação do servidor. Gerando fallback estilizado.');
      generateFallbackRefImg();
    } finally {
      setLoading(false);
    }
  };

  // Edits/Refines the current visual image based on prompt instruction
  const handleEditImage = async () => {
    if (!editInstruction.trim() || !generatedImg) return;
    setLoading(true);
    setErrorMessage(null);
    setAttachmentSuccess(false);

    try {
      const response = await fetch('/api/image/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt,
          editInstruction,
          originalImageBase64: generatedImg
        }),
      });
      const data = await response.json();

      if (data.success && data.imageBase64) {
        setGeneratedImg(data.imageBase64);
        setEditInstruction('');
      } else {
        setErrorMessage(data.error || 'Erro ao editar imagem.');
        // fallback simulated visual enhancement
        simulateFallbackEdit();
      }
    } catch (err: any) {
      setErrorMessage('Erro ao comunicar edição com o servidor.');
      simulateFallbackEdit();
    } finally {
      setLoading(false);
    }
  };

  // Helper: Create a gorgeous generated dynamic SVG pattern if the user's API Key isn't configured in the local playground yet.
  const generateFallbackRefImg = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      // Create atmospheric futuristic grid
      const grad = ctx.createLinearGradient(0, 0, 512, 512);
      grad.addColorStop(0, '#10b981'); // emerald
      grad.addColorStop(0.5, '#06b6d4'); // cyan
      grad.addColorStop(1, '#8b5cf6'); // violet
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 512, 512);

      // Draw artistic cross lines and circles
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 512; i += 32) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, 512);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(512, i);
        ctx.stroke();
      }

      // Draw beautiful main compositions
      ctx.fillStyle = 'rgba(23, 23, 23, 0.85)';
      ctx.beginPath();
      ctx.arc(256, 256, 140, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 4;
      ctx.stroke();

      // Title/Description simulation block
      ctx.fillStyle = '#ffffff';
      ctx.font = '24px "Space Grotesk", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(prompt.slice(0, 32) || 'Estudo Conceitual', 256, 240);

      ctx.fillStyle = '#a3a3a3';
      ctx.font = '14px monospace';
      ctx.fillText('[ fallback_simulation_vector ]', 256, 280);

      setGeneratedImg(canvas.toDataURL());
    }
  };

  const simulateFallbackEdit = () => {
    if (!generatedImg) return;
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const img = new Image();
      img.onload = () => {
        ctx.drawImage(img, 0, 0);
        // Draw an edit indicator or overlay
        ctx.fillStyle = 'rgba(217, 119, 6, 0.15)'; // light amber tint
        ctx.fillRect(0, 0, 512, 512);

        ctx.strokeStyle = '#d97706';
        ctx.lineWidth = 6;
        ctx.strokeRect(10, 10, 492, 492);

        ctx.fillStyle = '#f59e0b';
        ctx.font = 'bold 16px "JetBrains Mono"';
        ctx.textAlign = 'right';
        ctx.fillText(`+ EDIT: "${editInstruction.slice(0, 24)}..."`, 480, 480);

        setGeneratedImg(canvas.toDataURL());
        setEditInstruction('');
      };
      img.src = generatedImg;
    }
  };

  const handleAttach = () => {
    if (generatedImg) {
      onAttachReference(generatedImg);
      setAttachmentSuccess(true);
      setTimeout(() => setAttachmentSuccess(false), 2000);
    }
  };

  return (
    <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-5 flex flex-col gap-5">
      <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-amber-500 animate-pulse" />
          <h3 className="font-display font-semibold text-lg text-neutral-100">Estúdio de Referências Gemini (Imagen 3)</h3>
        </div>
        <span className="text-xs font-mono px-2 py-1 bg-amber-500/10 text-amber-400 rounded-lg border border-amber-500/20">
          gemini-3.1-flash-image-preview
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Left Side Inputs Form */}
        <div className="flex flex-col gap-4">
          <div>
            <label className="block text-xs font-mono text-neutral-400 mb-1.5" htmlFor="img_prompt_input">
              DIGITE O FEED CONCEPTUAL / DETALHES DA CENA:
            </label>
            <textarea
              id="img_prompt_input"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              className="w-full bg-neutral-950 border border-neutral-800 rounded-lg p-3 text-sm text-neutral-200 placeholder-neutral-600 focus:outline-none focus:border-amber-500 transition-colors resize-none h-24"
              placeholder="Ex: Minimalist Bauhaus architecture sketch, bold geometric vector, red circle highlight, textured print..."
            />
          </div>

          <button
            onClick={handleGenerate}
            disabled={loading || !prompt.trim()}
            className="w-full bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-neutral-950 font-semibold py-2.5 px-4 rounded-lg text-sm flex items-center justify-center gap-2 transition-all shadow-md active:scale-98"
            id="btn_generate_reference"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            <span>Gerar Referência com IA</span>
          </button>

          {/* Edit Instruction Block (Only active if we have a starting generated image) */}
          {generatedImg && (
            <div className="border-t border-neutral-800/80 pt-4 mt-1 flex flex-col gap-3">
              <div>
                <label className="block text-xs font-mono text-neutral-400 mb-1.5" htmlFor="img_edit_input">
                  COMANDO DE EDIÇÃO / AJUSTE (Image-to-Image):
                </label>
                <div className="flex gap-2">
                  <input
                    id="img_edit_input"
                    type="text"
                    value={editInstruction}
                    onChange={(e) => setEditInstruction(e.target.value)}
                    className="flex-1 bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-2 text-sm text-neutral-200 placeholder-neutral-600 focus:outline-none focus:border-amber-500"
                    placeholder="Ex: Mudar cores para tons frios de azul..."
                  />
                  <button
                    onClick={handleEditImage}
                    disabled={loading || !editInstruction.trim()}
                    className="bg-neutral-800 hover:bg-neutral-700 disabled:opacity-50 text-neutral-200 px-4 rounded-lg text-sm border border-neutral-700 flex items-center gap-1.5 transition-colors"
                    id="btn_apply_visual_edit"
                  >
                    <Edit3 className="w-4 h-4" />
                    <span>Editar</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {errorMessage && (
            <div className="p-3 bg-amber-500/5 border border-amber-500/20 rounded-lg text-xs leading-relaxed text-amber-500 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold mb-0.5">Aviso da API Gemini</p>
                <p>{errorMessage}</p>
              </div>
            </div>
          )}
        </div>

        {/* Right Side Image Display */}
        <div className="flex flex-col items-center justify-center bg-neutral-950 border border-neutral-800 rounded-lg overflow-hidden min-h-[250px] relative">
          {loading ? (
            <div className="flex flex-col items-center gap-3 p-5">
              <RefreshCw className="w-8 h-8 text-amber-500 animate-spin" />
              <p className="text-sm font-mono text-neutral-400 animate-pulse text-center">
                Processando imagem pelo modelo e-sports...
              </p>
            </div>
          ) : generatedImg ? (
            <div className="w-full h-full flex flex-col justify-between">
              <img
                src={generatedImg}
                alt="AI Generated Prompt Companion"
                className="w-full h-auto max-h-[300px] object-contain bg-neutral-900 border-b border-neutral-800"
              />
              <div className="p-3 bg-neutral-950 flex gap-2">
                <button
                  onClick={handleAttach}
                  className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-sm font-medium transition-all ${
                    attachmentSuccess 
                      ? 'bg-emerald-600 text-white' 
                      : 'bg-neutral-800 text-neutral-200 hover:bg-neutral-700 border border-neutral-700'
                  }`}
                  id="btn_attach_ai_ref"
                >
                  {attachmentSuccess ? <Check className="w-4 h-4" /> : <ImageIcon className="w-4 h-4" />}
                  <span>{attachmentSuccess ? 'Referência Vinculada!' : 'Vincular ao Exercício Atual'}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2 p-5 text-center max-w-sm">
              <ImageIcon className="w-10 h-10 text-neutral-700" />
              <p className="text-sm font-display text-neutral-400 font-semibold">Nenhuma referência visual carregada</p>
              <p className="text-xs text-neutral-600 font-mono">
                Submeter o tema ao Imagen cria esboços profissionais de exemplo para te orientar no desenho físico.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
