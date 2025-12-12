import React, { useState } from 'react';
import { 
  BarChart2, 
  MessageSquare, 
  TrendingUp, 
  AlertCircle, 
  Search, 
  RefreshCcw,
  Sparkles
} from 'lucide-react';
import { analyzeComments } from './services/geminiService';
import { AnalysisResult, Sentiment } from './types';
import { SAMPLE_COMMENTS } from './constants';
import StatsCard from './components/StatsCard';
import SentimentChart from './components/SentimentChart';
import CommentList from './components/CommentList';
import TopicBadge from './components/TopicBadge';

const App: React.FC = () => {
  const [inputText, setInputText] = useState<string>('');
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = async () => {
    if (!inputText.trim()) return;

    setIsAnalyzing(true);
    setError(null);
    setResult(null);

    try {
      const data = await analyzeComments(inputText);
      setResult(data);
    } catch (err) {
      setError("Falha na análise. Verifique sua chave de API ou tente novamente.");
      console.error(err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const loadSample = () => {
    setInputText(SAMPLE_COMMENTS);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-12">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-indigo-600 p-2 rounded-lg">
                <Sparkles className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600">
              Sentimento LA ELE AI
            </h1>
          </div>
          <div className="text-sm text-slate-500 hidden sm:block">
            Feito com 💙 FECAF 2025
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Intro / Input Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          <div className="lg:col-span-1 space-y-4">
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <h2 className="text-lg font-semibold mb-2 flex items-center">
                <MessageSquare className="w-5 h-5 mr-2 text-indigo-600" />
                Dados do Comentário
              </h2>
              <p className="text-sm text-slate-500 mb-4">
                Cole abaixo os comentários dos seus clientes para gerar uma análise instantânea.
              </p>
              
              <textarea
                className="w-full h-64 p-3 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none resize-none bg-slate-50"
                placeholder="Ex: O produto é excelente, mas a entrega demorou..."
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
              />
              
              <div className="flex space-x-3 mt-4">
                <button
                  onClick={handleAnalyze}
                  disabled={isAnalyzing || !inputText.trim()}
                  className={`flex-1 flex items-center justify-center py-2.5 px-4 rounded-lg text-sm font-medium text-white transition-colors
                    ${isAnalyzing || !inputText.trim() 
                      ? 'bg-indigo-300 cursor-not-allowed' 
                      : 'bg-indigo-600 hover:bg-indigo-700 shadow-md hover:shadow-lg'}`}
                >
                  {isAnalyzing ? (
                    <>
                      <RefreshCcw className="w-4 h-4 mr-2 animate-spin" />
                      Analisando...
                    </>
                  ) : (
                    <>
                      <Search className="w-4 h-4 mr-2" />
                      Analisar Sentimentos
                    </>
                  )}
                </button>
                <button
                  onClick={loadSample}
                  disabled={isAnalyzing}
                  className="px-4 py-2.5 rounded-lg border border-slate-200 text-slate-600 text-sm font-medium hover:bg-slate-50 transition-colors"
                >
                  Carregar Exemplo
                </button>
              </div>
              {error && (
                <div className="mt-4 p-3 bg-red-50 text-red-700 text-sm rounded-lg flex items-start">
                  <AlertCircle className="w-4 h-4 mr-2 mt-0.5 flex-shrink-0" />
                  {error}
                </div>
              )}
            </div>
          </div>

          {/* Results Section */}
          <div className="lg:col-span-2">
            {!result ? (
              <div className="h-full min-h-[400px] flex flex-col items-center justify-center bg-white rounded-xl border border-dashed border-slate-300 p-8 text-center">
                <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4">
                  <BarChart2 className="w-8 h-8 text-slate-400" />
                </div>
                <h3 className="text-lg font-medium text-slate-900">Aguardando Análise</h3>
                <p className="text-slate-500 max-w-sm mt-2">
                  Insira os comentários ao lado e clique em analisar para ver as métricas, tópicos e distribuição de sentimentos aqui.
                </p>
              </div>
            ) : (
              <div className="space-y-6 animate-fade-in">
                {/* Stats Row */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <StatsCard 
                    title="Satisfação Geral" 
                    value={`${result.overallScore}/100`} 
                    icon={TrendingUp} 
                    colorClass={result.overallScore > 70 ? 'bg-green-500' : result.overallScore > 40 ? 'bg-yellow-500' : 'bg-red-500'}
                    trend="Baseado na média ponderada"
                  />
                  <StatsCard 
                    title="Total Analisado" 
                    value={result.comments.length} 
                    icon={MessageSquare} 
                    colorClass="bg-blue-500"
                  />
                  <StatsCard 
                    title="Sentimento Dominante" 
                    value={
                      result.sentimentCount.positive > result.sentimentCount.negative 
                      ? 'Positivo' 
                      : result.sentimentCount.negative > result.sentimentCount.positive 
                        ? 'Negativo' 
                        : 'Neutro'
                    } 
                    icon={Sparkles} 
                    colorClass="bg-purple-500"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Chart Card */}
                  <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                    <h3 className="text-md font-semibold text-slate-900 mb-4">Distribuição de Sentimentos</h3>
                    <SentimentChart data={result.sentimentCount} />
                  </div>

                  {/* Summary & Topics Card */}
                  <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex flex-col">
                    <div className="mb-6">
                      <h3 className="text-md font-semibold text-slate-900 mb-3">Resumo Executivo</h3>
                      <p className="text-sm text-slate-600 leading-relaxed bg-slate-50 p-3 rounded-lg border border-slate-100">
                        {result.summary}
                      </p>
                    </div>
                    <div>
                      <h3 className="text-md font-semibold text-slate-900 mb-3">Principais Tópicos</h3>
                      <div className="flex flex-wrap">
                        {result.keyTopics.map((topic, i) => (
                          <TopicBadge key={i} topic={topic} />
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Detailed List */}
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                    <h3 className="text-md font-semibold text-slate-900 mb-4 flex justify-between items-center">
                        <span>Detalhamento dos Comentários</span>
                        <span className="text-xs font-normal text-slate-500 bg-slate-100 px-2 py-1 rounded">
                            {result.comments.length} itens
                        </span>
                    </h3>
                    <CommentList comments={result.comments} />
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;