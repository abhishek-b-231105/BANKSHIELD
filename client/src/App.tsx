import { useEffect, useRef, useState } from 'react';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { HowItWorks } from './components/HowItWorks';
import { MessageAnalyzer } from './components/MessageAnalyzer';
import { ResultsDashboard } from './components/ResultsDashboard';
import { SafetyAssistant } from './components/SafetyAssistant';
import { UrlSafetyChecker } from './components/UrlSafetyChecker';
import { analyzeMessageApi, fetchHealth } from './services/apiClient';
import type {
  Channel,
  HealthResponse,
  MessageAnalysisResult,
} from './types/api';

export function App() {
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [healthError, setHealthError] = useState(false);

  const [message, setMessage] = useState('');
  const [channel, setChannel] = useState<Channel>('SMS');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const [analyzedMessage, setAnalyzedMessage] = useState('');
  const [analysisResult, setAnalysisResult] =
    useState<MessageAnalysisResult | null>(null);

  const messageTextareaRef = useRef<HTMLTextAreaElement | null>(null);
  const urlInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    let active = true;
    fetchHealth()
      .then((data) => {
        if (active) {
          setHealth(data);
          setHealthError(false);
        }
      })
      .catch(() => {
        if (active) {
          setHealthError(true);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleStartAnalysis = () => {
    scrollToSection('message-analyzer');
    setTimeout(() => {
      messageTextareaRef.current?.focus();
    }, 350);
  };

  const handleOpenUrlChecker = () => {
    scrollToSection('url-checker');
    setTimeout(() => {
      urlInputRef.current?.focus();
    }, 350);
  };

  const handleAnalyze = async (
    overrideMessage?: string,
    overrideChannel?: Channel,
  ) => {
    const targetMessage = (overrideMessage ?? message).trim();
    const targetChannel = overrideChannel ?? channel;
    if (!targetMessage) return;

    setApiError(null);
    setIsAnalyzing(true);
    try {
      const result = await analyzeMessageApi(targetMessage, targetChannel);
      setAnalyzedMessage(targetMessage);
      setAnalysisResult(result);
      setTimeout(() => {
        scrollToSection('analysis-results');
      }, 100);
    } catch (err) {
      setApiError(
        err instanceof Error
          ? err.message
          : 'Unable to reach BANKSHIELD API. Please verify the backend server is running.',
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleReset = () => {
    setMessage('');
    setApiError(null);
    setAnalysisResult(null);
    setAnalyzedMessage('');
    handleStartAnalysis();
  };

  const handleClear = () => {
    setMessage('');
    setApiError(null);
  };

  return (
    <div className="min-h-screen bg-navy-950 text-white">
      <Header
        health={health}
        healthError={healthError}
        onNavigate={scrollToSection}
      />

      <main>
        <HeroSection
          onStartAnalysis={handleStartAnalysis}
          onOpenUrlChecker={handleOpenUrlChecker}
        />

        <MessageAnalyzer
          message={message}
          channel={channel}
          isLoading={isAnalyzing}
          apiError={apiError}
          textareaRef={messageTextareaRef}
          onMessageChange={setMessage}
          onChannelChange={setChannel}
          onAnalyze={handleAnalyze}
          onClear={handleClear}
        />

        {analysisResult && (
          <ResultsDashboard
            analyzedMessage={analyzedMessage}
            result={analysisResult}
            onReset={handleReset}
          />
        )}

        <UrlSafetyChecker inputRef={urlInputRef} />

        <HowItWorks />

        <SafetyAssistant />
      </main>

      <Footer />
    </div>
  );
}

export default App;

