// NaturalOrFakeNatty.jsx
// Single-file React component (default export) using Tailwind CSS.
// Funcionalidade: colar texto, analisar heurísticas simples para estimar "Natural vs Fake (IA)",
// mostrar pontuação, motivos, e dicas práticas para "vencer" na era das IAs generativas.
// Observação: esta é uma ferramenta heurística do lado do cliente — não usa inferência real de modelos
// e serve para educação e triagem rápida.

import React, { useState } from "react";
import { motion } from "framer-motion";

export default function NaturalOrFakeNatty() {
  const [text, setText] = useState("");
  const [result, setResult] = useState(null);

  function tokenizeWords(t) {
    return t
      .replace(/\n/g, " ")
      .replace(/[^\wÀ-ÿ'\s-]/g, " ")
      .split(/\s+/)
      .filter(Boolean);
  }

  function analyze(input) {
    const raw = input.trim();
    if (!raw) {
      setResult(null);
      return;
    }

    const sentences = raw.split(/[.!?]+/).map(s => s.trim()).filter(Boolean);
    const words = tokenizeWords(raw);
    const wordCount = words.length;
    const sentenceCount = Math.max(1, sentences.length);

    // Heurísticas simples
    const avgWordsPerSentence = wordCount / sentenceCount;

    // Type-token ratio (lexical richness)
    const uniqueWords = new Set(words.map(w => w.toLowerCase()));
    const typeTokenRatio = uniqueWords.size / Math.max(1, wordCount);

    // Repetição de palavras: ratio das top 5 palavras (não-stopwords)
    const stopwords = new Set(["de","da","do","em","e","o","a","que","um","uma","para","por","com","os","as","no","na","se","seu","sua","já","mais","como","foi","ser","ao","às","dos"]);
    const counts = {};
    words.forEach(w => {
      const lw = w.toLowerCase();
      if (!lw) return;
      counts[lw] = (counts[lw] || 0) + 1;
    });
    const sorted = Object.entries(counts).sort((a,b)=>b[1]-a[1]);
    let topNonStop = 0;
    let topNonStopWords = [];
    for (const [w,c] of sorted) {
      if (!stopwords.has(w)) {
        topNonStop++;
        topNonStopWords.push([w,c]);
        if (topNonStop >= 5) break;
      }
    }
    const repetitionScore = topNonStopWords.reduce((s,[w,c])=> s + c, 0) / Math.max(1, wordCount);

    // Padrões de transição (over-polished)
    const transitionPhrases = ["além disso","por outro lado","em suma","no entanto","portanto","de maneira geral","é importante notar","assim sendo","por exemplo"];
    const transitionsFound = transitionPhrases.filter(p => raw.toLowerCase().includes(p)).length;

    // Padrões de formalidade (muito neutro pode indicar IA)
    const formalPhrases = ["é importante","vale destacar","conforme mencionado","de acordo com","isso demonstra","é necessário"].filter(p => raw.toLowerCase().includes(p)).length;

    // Mistakes / authenticity: presence of slang, emojis, abbreviations
    const slangEmojis = /[:;=\-()\u{1F600}-\u{1F6FF}]|cara\b|mano\b|véi\b|pq\b|vc\b|tbm\b|kkk\b/i;
    const hasSlang = slangEmojis.test(raw);

    // Heurística consolidada: gerar uma pontuação 0..100 onde 100 = muito NATURAL
    // Penalizamos: avgWordsPerSentence muito regular, low lexical richness, high repetition, many formal transitions, no slang
    let score = 50;

    // Se frases muito longas ou muito curtas
    if (avgWordsPerSentence < 8) score -= 3; // muito fragmentado
    if (avgWordsPerSentence > 25) score -= 6; // muito polido e longo
    // lexical
    if (typeTokenRatio < 0.35) score -= 12;
    else if (typeTokenRatio < 0.5) score -= 4;
    else score += 6;

    // repetição
    if (repetitionScore > 0.15) score -= 10;
    else if (repetitionScore > 0.08) score -= 4;

    // transições e formalidade = aumento de suspeita
    score -= transitionsFound * 3;
    score -= formalPhrases * 2;

    // autenticidade
    if (hasSlang) score += 8;

    // comprimento geral
    if (wordCount < 30) score -= 5; // texto muito curto pode ser tanto humano quanto IA — leve penalidade
    if (wordCount > 1000) score += 4; // longo e variado tende a ser mais natural (com ressalvas)

    // normalizar
    score = Math.max(0, Math.min(100, Math.round(score)));

    // gerar explicações legíveis
    const reasons = [];
    reasons.push(`Comprimento: ${wordCount} palavras, ${sentenceCount} sentenças (média ${avgWordsPerSentence.toFixed(1)} palavras/sentença).`);
    reasons.push(`Riqueza léxica (type-token): ${(typeTokenRatio*100).toFixed(1)}%.`);
    reasons.push(`Repetição das top palavras-chave: ${(repetitionScore*100).toFixed(1)}% do texto.`);
    if (transitionsFound) reasons.push(`Uso de ${transitionsFound} frases de transição formais detectadas.`);
    if (formalPhrases) reasons.push(`Presença de ${formalPhrases} frases formais típicas de texto polido.`);
    if (hasSlang) reasons.push("Contém gírias/emoji/abreviações — sinal de autenticidade pessoal.");

    const verdict = score >= 60 ? "Provavelmente NATURAL (humano)" : score >= 40 ? "Possivelmente MISTO / Ambíguo" : "Provavelmente FAKE / Gerado por IA";

    setResult({ score, verdict, reasons, topNonStopWords });
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 text-slate-100 p-6 flex items-start justify-center">
      <div className="w-full max-w-4xl">
        <header className="mb-6">
          <h1 className="text-3xl font-extrabold">Natural ou Fake — Natty? <span className="text-indigo-300">Como Vencer na Era das IAs Generativas</span></h1>
          <p className="mt-2 text-slate-300">Cole um texto abaixo e veja uma estimativa rápida (heurística) se ele parece humano ou gerado por IA — +dicas práticas para manter voz autêntica.</p>
        </header>

        <main className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section className="bg-slate-800 p-4 rounded-2xl shadow-lg">
            <label className="block mb-2 font-semibold">Texto para analisar</label>
            <textarea
              className="w-full h-64 p-3 rounded-md bg-slate-900 text-slate-50 border border-slate-700"
              placeholder="Cole aqui um parágrafo, artigo, legenda..."
              value={text}
              onChange={(e) => setText(e.target.value)}
            />

            <div className="flex gap-3 mt-3">
              <button
                onClick={() => analyze(text)}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 rounded-lg font-semibold shadow"
              >
                Analisar
              </button>
              <button
                onClick={() => { setText(''); setResult(null); }}
                className="px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg"
              >
                Limpar
              </button>
              <button
                onClick={() => setText(sampleText)}
                className="ml-auto px-3 py-2 border rounded-lg text-sm border-slate-600"
              >
                Exemplo
              </button>
            </div>

            <div className="mt-4 text-sm text-slate-400">
              <strong>Atenção:</strong> esta ferramenta usa heurísticas client-side e não substitui análise profissional ou modelos especializados. Use como orientação.
            </div>
          </section>

          <section className="bg-slate-800 p-4 rounded-2xl shadow-lg">
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
              <h2 className="text-xl font-bold mb-2">Resultado</h2>

              {result ? (
                <div>
                  <div className="flex items-center gap-4">
                    <div className="w-24 h-24 rounded-full bg-gradient-to-br from-indigo-600 to-pink-500 flex items-center justify-center text-2xl font-bold">
                      {result.score}
                    </div>
                    <div>
                      <div className="text-lg font-semibold">{result.verdict}</div>
                      <div className="text-sm text-slate-300 mt-1">Interpretação heurística — use com cautela.</div>
                    </div>
                  </div>

                  <div className="mt-4">
                    <h3 className="font-semibold">Por que:</h3>
                    <ul className="list-disc ml-6 mt-2 text-slate-200">
                      {result.reasons.map((r,i)=>(<li key={i}>{r}</li>))}
                    </ul>

                    {result.topNonStopWords.length > 0 && (
                      <div className="mt-3 text-sm text-slate-300">
                        <strong>Palavras mais frequentes (não-stopwords):</strong>
                        <div className="mt-1 flex gap-2 flex-wrap">
                          {result.topNonStopWords.map(([w,c]) => (
                            <span className="px-2 py-1 bg-slate-700 rounded text-sm" key={w}>{w} ({c})</span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="mt-4 bg-slate-900 p-3 rounded">
                    <h4 className="font-semibold">Dicas rápidas para soar mais NATURAL</h4>
                    <ul className="ml-5 list-disc mt-2 text-sm text-slate-200">
                      <li>Use pequenas inconsistências e histórias pessoais — detalhes únicos ajudam a identificar autoria humana.</li>
                      <li>Adote voz própria: coloquialismos, gírias regionais e abreviações (com parcimônia) ajudam.</li>
                      <li>Evite frases longas e muito polidas o tempo todo; variação no ritmo das sentenças é natural.</li>
                      <li>Inclua opiniões claras e exemplos específicos — IAs tendem a ser vagamente neutras.</li>
                      <li>Reescreva trechos gerados por IA com sua própria perspectiva e pequenas imperfeições.</li>
                    </ul>
                  </div>

                </div>
              ) : (
                <div className="text-slate-400">Cole um texto e clique em "Analisar" para ver a avaliação.</div>
              )}

              <div className="mt-5 border-t border-slate-700 pt-4 text-sm text-slate-300">
                <h4 className="font-semibold">Como "vencer" na era das IAs gerativas</h4>
                <ol className="ml-5 list-decimal mt-2">
                  <li>Saiba quando usar IA: acelera rascunhos, sugere ideias, mas não entregue sem personalizar.</li>
                  <li>Crie uma assinatura de voz — padrões repetidos, frases favoritas e pequenas falhas intencionais.</li>
                  <li>Aprenda prompts efetivos e revise o output com seu conhecimento e experiência.</li>
                  <li>Use ferramentas de verificação e marcação quando necessário (transparência aumenta confiança).</li>
                  <li>Eduque seu público: mostrar que você usa IA com responsabilidade pode ser diferencial competitivo.</li>
                </ol>
              </div>

            </motion.div>
          </section>
        </main>

        <footer className="mt-6 p-4 text-sm text-slate-400">Feito com ❤️ — Lembre-se: ferramentas heurísticas têm limites. Para detecção confiável, use modelos especializados e análises forenses.</footer>
      </div>
    </div>
  );
}

// Texto de exemplo usado pelo botão "Exemplo"
const sampleText = `Hoje quero compartilhar algo pessoal: quando comecei a escrever, eu sempre tentava soar perfeito — mas percebi que as falhas e as lembranças pequenas que eu coloco nas histórias é que deixam tudo mais humano. Por exemplo, naquela vez que perdi o ônibus e encontrei uma livraria pequena na esquina... aquilo mudou meu dia. É assim que escrevo agora, com calma e com bastante verdade.`;
