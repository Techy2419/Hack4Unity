import React, { useState } from 'react';
import LandingPage from './pages/LandingPage';
import TopicSelection from './pages/TopicSelection';
import ConversationRoom from './pages/ConversationRoom';
import ResultsPage from './pages/ResultsPage';

function App() {
  const [currentView, setCurrentView] = useState('landing'); // landing, topics, conversation, results
  const [selectedTopic, setSelectedTopic] = useState(null);
  const [conversationData, setConversationData] = useState(null);
  const [conversationReport, setConversationReport] = useState(null);

  const handleStart = () => {
    setCurrentView('topics');
  };

  const handleTopicSelected = (topic) => {
    setSelectedTopic(topic);
    setCurrentView('conversation');
  };

  const handleConversationEnd = (report) => {
    setConversationReport(report);
    setCurrentView('results');
  };

  const handleBackToHome = () => {
    setCurrentView('landing');
    setSelectedTopic(null);
    setConversationData(null);
    setConversationReport(null);
  };

  return (
    <div className="min-h-screen">
      {currentView === 'landing' && (
        <LandingPage onStart={handleStart} />
      )}

      {currentView === 'topics' && (
        <TopicSelection onTopicSelected={handleTopicSelected} onBack={handleBackToHome} />
      )}

      {currentView === 'conversation' && (
        <ConversationRoom
          topic={selectedTopic}
          onConversationEnd={handleConversationEnd}
          onExit={handleBackToHome}
        />
      )}

      {currentView === 'results' && (
        <ResultsPage report={conversationReport} onBackToHome={handleBackToHome} />
      )}
    </div>
  );
}

export default App;
