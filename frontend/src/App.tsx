import { useState } from 'react';
import { AnalyzerWorkspace } from './components/AnalyzerWorkspace';
import { Footer } from './components/Footer';
import { LandingHero } from './components/LandingHero';
import { Navbar } from './components/Navbar';
import { ResultsDashboard } from './components/ResultsDashboard';
import { SAMPLE_JOBS } from './data/sampleJob';
import { analyzeResumeRequest } from './lib/api';
import type { AnalysisResult } from './types';

function scrollToId(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

export default function App() {
  const [file, setFile] = useState<File | null>(null);
  const [jobDescription, setJobDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AnalysisResult | null>(null);

  const handleLoadSampleAndScroll = () => {
    setError(null);
    setJobDescription(SAMPLE_JOBS[0].description);
    scrollToId('analyzer');
  };

  const handleAnalyze = async () => {
    setError(null);

    if (!file) {
      setError('Please upload your resume in PDF format before analyzing.');
      return;
    }

    if (!file.name.toLowerCase().endsWith('.pdf')) {
      setError('Only PDF files are supported. Please select a .pdf resume.');
      return;
    }

    if (jobDescription.trim().length < 30) {
      setError('Please paste a job description (at least 30 characters).');
      return;
    }

    setLoading(true);
    try {
      const data = await analyzeResumeRequest(file, jobDescription);
      setResult(data);
      // Allow results section to render before smooth scrolling
      requestAnimationFrame(() => {
        setTimeout(() => scrollToId('results'), 60);
      });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Something went wrong while analyzing your resume.';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setFile(null);
    setJobDescription('');
    setError(null);
    setResult(null);
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#f5f8fc]">
      <Navbar
        onNavigateAnalyze={() => scrollToId('analyzer')}
        hasResults={Boolean(result)}
        onNavigateResults={() => scrollToId('results')}
      />

      <main className="flex-1">
        <LandingHero
          onStartAnalyze={() => scrollToId('analyzer')}
          onLoadSampleAndScroll={handleLoadSampleAndScroll}
        />

        <AnalyzerWorkspace
          file={file}
          jobDescription={jobDescription}
          loading={loading}
          error={error}
          onFileChange={setFile}
          onJobDescriptionChange={setJobDescription}
          onAnalyze={handleAnalyze}
          onClearError={() => setError(null)}
          onReset={handleReset}
        />

        {result && (
          <ResultsDashboard
            result={result}
            onAnalyzeAnother={() => scrollToId('analyzer')}
          />
        )}
      </main>

      <Footer />
    </div>
  );
}
