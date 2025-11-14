import React, { useState, useEffect } from 'react';
import { ArrowLeft, Loader } from 'lucide-react';

function TopicSelection({ onTopicSelected, onBack }) {
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTopic, setSelectedTopic] = useState(null);
  const [selectedStance, setSelectedStance] = useState(null);

  useEffect(() => {
    fetchTopics();
  }, []);

  const fetchTopics = async () => {
    try {
      const response = await fetch('http://localhost:3001/api/topics');
      const data = await response.json();
      setTopics(data);
    } catch (error) {
      console.error('Error fetching topics:', error);
      // Fallback topics if API fails
      setTopics([
        {
          id: 'climate-action',
          title: 'Climate Action',
          description: 'How should we address climate change?',
          stances: [
            { id: 'government-led', label: 'Government regulation is key' },
            { id: 'market-driven', label: 'Market solutions work best' }
          ]
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleTopicClick = (topic) => {
    setSelectedTopic(topic);
    setSelectedStance(null);
  };

  const handleStanceClick = (stance) => {
    setSelectedStance(stance);
  };

  const handleContinue = () => {
    if (selectedTopic && selectedStance) {
      onTopicSelected({
        topicId: selectedTopic.id,
        topic: selectedTopic.title,
        stance: selectedStance.id,
        stanceLabel: selectedStance.label
      });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader className="w-8 h-8 animate-spin text-bridge-blue" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 py-12">
      <div className="container mx-auto px-4 max-w-4xl">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-8"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Home
        </button>

        <div className="card mb-8">
          <h1 className="text-3xl font-bold mb-4">Choose a Topic</h1>
          <p className="text-gray-600">
            Select a topic you care about and your perspective. We'll match you with someone who sees it differently.
          </p>
        </div>

        {/* Topic Selection */}
        {!selectedTopic && (
          <div className="space-y-4">
            {topics.map((topic) => (
              <button
                key={topic.id}
                onClick={() => handleTopicClick(topic)}
                className="w-full card hover:shadow-xl transition-shadow text-left group"
              >
                <h3 className="text-xl font-bold mb-2 group-hover:text-bridge-blue transition-colors">
                  {topic.title}
                </h3>
                <p className="text-gray-600">{topic.description}</p>
              </button>
            ))}
          </div>
        )}

        {/* Stance Selection */}
        {selectedTopic && (
          <div>
            <div className="card mb-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h2 className="text-2xl font-bold mb-2">{selectedTopic.title}</h2>
                  <p className="text-gray-600">{selectedTopic.description}</p>
                </div>
                <button
                  onClick={() => setSelectedTopic(null)}
                  className="text-sm text-gray-500 hover:text-gray-700"
                >
                  Change topic
                </button>
              </div>

              <div className="border-t pt-4">
                <h3 className="font-bold mb-4">What's your perspective?</h3>
                <div className="space-y-3">
                  {selectedTopic.stances.map((stance) => (
                    <button
                      key={stance.id}
                      onClick={() => handleStanceClick(stance)}
                      className={`w-full p-4 rounded-lg border-2 transition-all text-left ${
                        selectedStance?.id === stance.id
                          ? 'border-bridge-blue bg-blue-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                            selectedStance?.id === stance.id
                              ? 'border-bridge-blue'
                              : 'border-gray-300'
                          }`}
                        >
                          {selectedStance?.id === stance.id && (
                            <div className="w-3 h-3 rounded-full bg-bridge-blue" />
                          )}
                        </div>
                        <span className="font-medium">{stance.label}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {selectedStance && (
              <div className="card bg-blue-50 border-2 border-bridge-blue mb-6">
                <h3 className="font-bold mb-2">What happens next?</h3>
                <ul className="space-y-2 text-sm text-gray-700">
                  <li className="flex gap-2">
                    <span>1.</span>
                    <span>We'll match you with someone who chose a different perspective</span>
                  </li>
                  <li className="flex gap-2">
                    <span>2.</span>
                    <span>You'll take turns sharing your views and listening actively</span>
                  </li>
                  <li className="flex gap-2">
                    <span>3.</span>
                    <span>Before responding, you must show you understood what they said</span>
                  </li>
                  <li className="flex gap-2">
                    <span>4.</span>
                    <span>Our AI will help keep the conversation constructive</span>
                  </li>
                </ul>
              </div>
            )}

            <button
              onClick={handleContinue}
              disabled={!selectedStance}
              className="btn-primary w-full"
            >
              Find a Conversation Partner
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default TopicSelection;
