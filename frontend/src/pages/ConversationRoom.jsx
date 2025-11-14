import React, { useState, useEffect, useRef } from 'react';
import { ArrowLeft, Send, Loader, AlertCircle, CheckCircle, TrendingUp, X } from 'lucide-react';
import socketService from '../services/socketService';
import MessageBubble from '../components/MessageBubble';
import SummaryPrompt from '../components/SummaryPrompt';
import MediationAlert from '../components/MediationAlert';
import MetricsPanel from '../components/MetricsPanel';

function ConversationRoom({ topic, onConversationEnd, onExit }) {
  const [connectionState, setConnectionState] = useState('connecting'); // connecting, waiting, matched, active
  const [partner, setPartner] = useState(null);
  const [conversationId, setConversationId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [requiresSummary, setRequiresSummary] = useState(false);
  const [messageToSummarize, setMessageToSummarize] = useState(null);
  const [summaryInput, setSummaryInput] = useState('');
  const [summaryFeedback, setSummaryFeedback] = useState(null);
  const [mediationPrompts, setMediationPrompts] = useState([]);
  const [showMetrics, setShowMetrics] = useState(false);
  const [metrics, setMetrics] = useState(null);
  const [analysisWarning, setAnalysisWarning] = useState(null);

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    const socket = socketService.connect();

    // Set up listeners
    socketService.on('waiting_for_match', (data) => {
      console.log('Waiting for match:', data);
      setConnectionState('waiting');
    });

    socketService.on('match_found', (data) => {
      console.log('Match found:', data);
      setConnectionState('matched');
      setConversationId(data.conversationId);
      setPartner(data.partner);

      // Transition to active after brief delay
      setTimeout(() => {
        setConnectionState('active');
        addSystemMessage(`Connected! You're talking with someone who believes: "${data.partner.stanceLabel}"`);
      }, 1500);
    });

    socketService.on('new_message', (data) => {
      console.log('New message:', data);
      setMessages(prev => [...prev, {
        id: data.messageId,
        type: 'message',
        userId: data.userId,
        content: data.message,
        timestamp: data.timestamp,
        isOwn: data.isOwn,
        analysis: data.analysis
      }]);

      // Check for AI warnings
      if (data.analysis && !data.isOwn) {
        if (data.analysis.toxicityLevel === 'high' || data.analysis.isInflammatory) {
          // Optionally show warning about partner's message
        }
      }
    });

    socketService.on('summary_required', (data) => {
      console.log('Summary required:', data);
      setRequiresSummary(true);
      setMessageToSummarize(data.originalMessage);
    });

    socketService.on('summary_verification', (verification) => {
      console.log('Summary verification:', verification);
      setSummaryFeedback(verification);

      if (verification.isValid) {
        setRequiresSummary(false);
        setMessageToSummarize(null);
        setSummaryInput('');
        setTimeout(() => setSummaryFeedback(null), 3000);
      }
    });

    socketService.on('summary_accepted', (data) => {
      console.log('Summary accepted:', data);
      setMessages(prev => [...prev, {
        id: `summary-${Date.now()}`,
        type: 'summary',
        userId: data.userId,
        content: data.summary,
        originalMessageId: data.originalMessageId,
        timestamp: Date.now(),
        isOwn: data.isOwn
      }]);
    });

    socketService.on('mediation_prompt', (data) => {
      console.log('Mediation prompt:', data);
      setMediationPrompts(data.prompts);
      setTimeout(() => setMediationPrompts([]), 10000); // Clear after 10s
    });

    socketService.on('metrics_update', (data) => {
      console.log('Metrics update:', data);
      setMetrics(data);
    });

    socketService.on('conversation_ended', (report) => {
      console.log('Conversation ended:', report);
      onConversationEnd(report);
    });

    socketService.on('partner_disconnected', (data) => {
      addSystemMessage('Your partner has disconnected. The conversation has ended.');
      setTimeout(() => {
        handleEndConversation();
      }, 3000);
    });

    // Join queue
    socketService.emit('join_queue', {
      topic: topic.topic,
      topicId: topic.topicId,
      stance: topic.stance,
      stanceLabel: topic.stanceLabel
    });

    // Cleanup
    return () => {
      socketService.removeAllListeners('waiting_for_match');
      socketService.removeAllListeners('match_found');
      socketService.removeAllListeners('new_message');
      socketService.removeAllListeners('summary_required');
      socketService.removeAllListeners('summary_verification');
      socketService.removeAllListeners('summary_accepted');
      socketService.removeAllListeners('mediation_prompt');
      socketService.removeAllListeners('metrics_update');
      socketService.removeAllListeners('conversation_ended');
      socketService.removeAllListeners('partner_disconnected');
    };
  }, [topic]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const addSystemMessage = (content) => {
    setMessages(prev => [...prev, {
      id: `system-${Date.now()}`,
      type: 'system',
      content,
      timestamp: Date.now()
    }]);
  };

  const handleSendMessage = (e) => {
    e.preventDefault();

    if (!inputMessage.trim()) return;

    // Analyze message before sending
    const analysis = analyzeMessageClient(inputMessage);

    if (analysis.toxicityLevel === 'high') {
      setAnalysisWarning({
        type: 'warning',
        message: 'This message may escalate the conversation. Consider rephrasing.',
        suggestions: analysis.suggestions
      });
      return;
    }

    socketService.emit('send_message', {
      conversationId,
      message: inputMessage.trim()
    });

    setInputMessage('');
    setAnalysisWarning(null);
  };

  const handleSubmitSummary = (e) => {
    e.preventDefault();

    if (!summaryInput.trim()) return;

    socketService.emit('submit_summary', {
      conversationId,
      summary: summaryInput.trim(),
      originalMessageId: messageToSummarize.id
    });
  };

  const handleEndConversation = () => {
    if (conversationId) {
      socketService.emit('end_conversation', conversationId);
    } else {
      onExit();
    }
  };

  const handleRequestMetrics = () => {
    if (conversationId) {
      socketService.emit('get_metrics', conversationId);
      setShowMetrics(true);
    }
  };

  const analyzeMessageClient = (message) => {
    // Simple client-side analysis for immediate feedback
    const lowerMessage = message.toLowerCase();
    const inflammatoryWords = ['stupid', 'idiot', 'moron', 'dumb'];
    const hasInflammatory = inflammatoryWords.some(word => lowerMessage.includes(word));

    return {
      toxicityLevel: hasInflammatory ? 'high' : 'low',
      suggestions: hasInflammatory ? ['Try using "I feel" statements instead of labels'] : []
    };
  };

  const dismissWarning = () => {
    setAnalysisWarning(null);
    // Allow sending anyway
    socketService.emit('send_message', {
      conversationId,
      message: inputMessage.trim()
    });
    setInputMessage('');
  };

  // Render different states
  if (connectionState === 'connecting') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-green-50">
        <div className="text-center">
          <Loader className="w-12 h-12 animate-spin text-bridge-blue mx-auto mb-4" />
          <p className="text-xl text-gray-700">Connecting...</p>
        </div>
      </div>
    );
  }

  if (connectionState === 'waiting') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-green-50">
        <div className="card max-w-md text-center">
          <Loader className="w-12 h-12 animate-spin text-bridge-blue mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2">Finding Your Match</h2>
          <p className="text-gray-600 mb-6">
            Looking for someone with a different perspective on <span className="font-semibold">{topic.topic}</span>
          </p>
          <p className="text-sm text-gray-500 mb-4">
            Your view: {topic.stanceLabel}
          </p>
          <button onClick={handleEndConversation} className="btn-secondary">
            Cancel
          </button>
        </div>
      </div>
    );
  }

  if (connectionState === 'matched') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-green-50">
        <div className="card max-w-md text-center">
          <CheckCircle className="w-16 h-16 text-bridge-green mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2">Match Found!</h2>
          <p className="text-gray-600">
            Starting conversation...
          </p>
        </div>
      </div>
    );
  }

  // Active conversation
  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      {/* Header */}
      <div className="bg-white border-b shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={handleEndConversation}
                className="text-gray-600 hover:text-gray-900"
                title="End conversation"
              >
                <X className="w-6 h-6" />
              </button>
              <div>
                <h2 className="text-lg font-bold">{topic.topic}</h2>
                <p className="text-sm text-gray-500">
                  Talking with: {partner?.stanceLabel}
                </p>
              </div>
            </div>
            <button
              onClick={handleRequestMetrics}
              className="flex items-center gap-2 px-4 py-2 bg-blue-50 text-bridge-blue rounded-lg hover:bg-blue-100 transition-colors"
            >
              <TrendingUp className="w-4 h-4" />
              <span className="font-medium">View Metrics</span>
            </button>
          </div>
        </div>
      </div>

      {/* Mediation Alerts */}
      {mediationPrompts.length > 0 && (
        <MediationAlert prompts={mediationPrompts} onDismiss={() => setMediationPrompts([])} />
      )}

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto container mx-auto px-4 py-6 max-w-4xl">
        <div className="space-y-4">
          {messages.map((message) => (
            <MessageBubble key={message.id} message={message} />
          ))}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Summary Prompt */}
      {requiresSummary && messageToSummarize && (
        <SummaryPrompt
          message={messageToSummarize}
          summaryInput={summaryInput}
          setSummaryInput={setSummaryInput}
          onSubmit={handleSubmitSummary}
          feedback={summaryFeedback}
        />
      )}

      {/* Message Input */}
      {!requiresSummary && (
        <div className="bg-white border-t shadow-lg">
          <div className="container mx-auto px-4 py-4 max-w-4xl">
            {analysisWarning && (
              <div className="mb-4 p-4 bg-orange-50 border border-orange-200 rounded-lg">
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-orange-600 mt-0.5" />
                  <div className="flex-1">
                    <p className="font-medium text-orange-900 mb-1">{analysisWarning.message}</p>
                    {analysisWarning.suggestions.map((suggestion, idx) => (
                      <p key={idx} className="text-sm text-orange-700">{suggestion}</p>
                    ))}
                    <div className="flex gap-2 mt-3">
                      <button
                        onClick={() => setAnalysisWarning(null)}
                        className="text-sm px-3 py-1 bg-white border border-orange-300 rounded hover:bg-orange-50"
                      >
                        Revise
                      </button>
                      <button
                        onClick={dismissWarning}
                        className="text-sm px-3 py-1 bg-orange-600 text-white rounded hover:bg-orange-700"
                      >
                        Send Anyway
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            <form onSubmit={handleSendMessage} className="flex gap-2">
              <input
                ref={inputRef}
                type="text"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                placeholder="Share your perspective..."
                className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-bridge-blue"
              />
              <button
                type="submit"
                disabled={!inputMessage.trim()}
                className="btn-primary flex items-center gap-2"
              >
                <Send className="w-5 h-5" />
                <span>Send</span>
              </button>
            </form>

            <p className="text-xs text-gray-500 mt-2 text-center">
              Active listening is required - you'll summarize messages before responding
            </p>
          </div>
        </div>
      )}

      {/* Metrics Modal */}
      {showMetrics && metrics && (
        <MetricsPanel metrics={metrics} onClose={() => setShowMetrics(false)} />
      )}
    </div>
  );
}

export default ConversationRoom;
