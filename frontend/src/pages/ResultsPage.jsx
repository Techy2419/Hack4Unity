import React from 'react';
import { Award, TrendingUp, Heart, MessageCircle, Home, Share2 } from 'lucide-react';

function ResultsPage({ report, onBackToHome }) {
  if (!report) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>No conversation report available</p>
      </div>
    );
  }

  const formatDuration = (ms) => {
    const minutes = Math.floor(ms / 60000);
    const seconds = Math.floor((ms % 60000) / 1000);
    return `${minutes}m ${seconds}s`;
  };

  const getQualityColor = (score) => {
    if (score >= 80) return 'from-green-500 to-emerald-500';
    if (score >= 60) return 'from-blue-500 to-cyan-500';
    if (score >= 40) return 'from-orange-500 to-amber-500';
    return 'from-red-500 to-rose-500';
  };

  const getQualityLabel = (score) => {
    if (score >= 80) return 'Excellent Bridge Building!';
    if (score >= 60) return 'Good Dialogue!';
    if (score >= 40) return 'Fair Conversation';
    return 'Room for Improvement';
  };

  const qualityScore = report.metrics?.qualityScore || 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 py-12">
      <div className="container mx-auto px-4 max-w-4xl">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-block bg-gradient-to-r from-bridge-blue to-bridge-green p-1 rounded-full mb-4">
            <div className="bg-white rounded-full p-4">
              <Award className="w-16 h-16 text-bridge-blue" />
            </div>
          </div>
          <h1 className="text-4xl font-bold mb-4">Conversation Complete</h1>
          <p className="text-xl text-gray-600">
            Thank you for bridging divides through dialogue
          </p>
        </div>

        {/* Overall Score */}
        <div className={`card mb-8 bg-gradient-to-br ${getQualityColor(qualityScore)} text-white`}>
          <div className="text-center">
            <h2 className="text-2xl font-bold mb-2">Your Dialogue Quality Score</h2>
            <div className="flex items-baseline justify-center gap-2 mb-2">
              <span className="text-6xl font-bold">{qualityScore}</span>
              <span className="text-3xl opacity-80">/100</span>
            </div>
            <p className="text-xl font-semibold opacity-90">
              {getQualityLabel(qualityScore)}
            </p>
          </div>
        </div>

        {/* Topic Summary */}
        <div className="card mb-8">
          <h3 className="text-xl font-bold mb-3">Conversation Topic</h3>
          <p className="text-lg text-gray-700 mb-2">{report.topic}</p>
          <p className="text-sm text-gray-500">Duration: {formatDuration(report.duration)}</p>
        </div>

        {/* Detailed Metrics */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <div className="card border-l-4 border-bridge-blue">
            <div className="flex items-center gap-3 mb-3">
              <div className="bg-blue-100 p-2 rounded-lg">
                <TrendingUp className="w-6 h-6 text-bridge-blue" />
              </div>
              <h3 className="font-bold text-lg">Understanding</h3>
            </div>
            <p className="text-4xl font-bold text-bridge-blue mb-2">
              {report.metrics.averageSummarizationAccuracy}%
            </p>
            <p className="text-sm text-gray-600">
              Average accuracy of your summaries
            </p>
            {report.metrics.averageSummarizationAccuracy >= 70 && (
              <p className="mt-2 text-sm text-green-600 font-medium">
                ✓ Excellent active listening!
              </p>
            )}
          </div>

          <div className="card border-l-4 border-bridge-green">
            <div className="flex items-center gap-3 mb-3">
              <div className="bg-green-100 p-2 rounded-lg">
                <Heart className="w-6 h-6 text-bridge-green" />
              </div>
              <h3 className="font-bold text-lg">Empathy</h3>
            </div>
            <p className="text-4xl font-bold text-bridge-green mb-2">
              {report.metrics.bridgingLanguageCount}
            </p>
            <p className="text-sm text-gray-600">
              Instances of bridging language
            </p>
            {report.metrics.bridgingLanguageCount >= 5 && (
              <p className="mt-2 text-sm text-green-600 font-medium">
                ✓ Strong empathetic communication!
              </p>
            )}
          </div>

          <div className="card border-l-4 border-gray-400">
            <div className="flex items-center gap-3 mb-3">
              <div className="bg-gray-100 p-2 rounded-lg">
                <MessageCircle className="w-6 h-6 text-gray-600" />
              </div>
              <h3 className="font-bold text-lg">Engagement</h3>
            </div>
            <p className="text-4xl font-bold text-gray-600 mb-2">
              {report.metrics.messageCount}
            </p>
            <p className="text-sm text-gray-600">
              Messages exchanged
            </p>
            {report.metrics.messageCount >= 15 && (
              <p className="mt-2 text-sm text-green-600 font-medium">
                ✓ Substantive dialogue!
              </p>
            )}
          </div>

          <div className="card border-l-4 border-orange-400">
            <div className="flex items-center gap-3 mb-3">
              <div className="bg-orange-100 p-2 rounded-lg">
                <Award className="w-6 h-6 text-orange-600" />
              </div>
              <h3 className="font-bold text-lg">Respectfulness</h3>
            </div>
            <p className="text-4xl font-bold text-orange-600 mb-2">
              {report.metrics.toxicityEvents === 0 ? '100%' : Math.max(0, 100 - report.metrics.toxicityEvents * 20) + '%'}
            </p>
            <p className="text-sm text-gray-600">
              {report.metrics.toxicityEvents} tension event{report.metrics.toxicityEvents !== 1 ? 's' : ''}
            </p>
            {report.metrics.toxicityEvents === 0 && (
              <p className="mt-2 text-sm text-green-600 font-medium">
                ✓ Maintained respect throughout!
              </p>
            )}
          </div>
        </div>

        {/* Common Ground */}
        {report.commonGround?.hasCommonGround && (
          <div className="card mb-8 bg-gradient-to-r from-green-50 to-blue-50 border-2 border-green-200">
            <h3 className="text-xl font-bold mb-3 flex items-center gap-2">
              <Heart className="w-6 h-6 text-green-600" />
              Common Ground Discovered
            </h3>
            {report.commonGround.sharedValues.length > 0 && (
              <div className="mb-3">
                <p className="font-semibold text-gray-700 mb-2">Shared Values:</p>
                <div className="flex flex-wrap gap-2">
                  {report.commonGround.sharedValues.map((value, idx) => (
                    <span
                      key={idx}
                      className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium"
                    >
                      {value}
                    </span>
                  ))}
                </div>
              </div>
            )}
            <p className="text-sm text-gray-700">
              Despite different perspectives, you found areas of agreement. This is the foundation for constructive dialogue!
            </p>
          </div>
        )}

        {/* Key Insights */}
        <div className="card mb-8">
          <h3 className="text-xl font-bold mb-4">What We Learned</h3>
          <div className="space-y-3 text-gray-700">
            <div className="flex items-start gap-3">
              <div className="w-2 h-2 bg-bridge-blue rounded-full mt-2"></div>
              <p>
                <span className="font-semibold">Active Listening Works:</span> By summarizing before responding,
                you ensured genuine understanding rather than just waiting to talk.
              </p>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-2 h-2 bg-bridge-green rounded-full mt-2"></div>
              <p>
                <span className="font-semibold">Structured Dialogue Matters:</span> Professional mediation
                techniques helped navigate a potentially divisive topic constructively.
              </p>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-2 h-2 bg-bridge-orange rounded-full mt-2"></div>
              <p>
                <span className="font-semibold">Empathy Builds Bridges:</span> Understanding someone's perspective
                doesn't require agreeing with it - just listening with an open mind.
              </p>
            </div>
          </div>
        </div>

        {/* Impact Statement */}
        <div className="card bg-gradient-to-br from-blue-600 to-green-600 text-white mb-8">
          <h3 className="text-2xl font-bold mb-3">The Real-World Impact</h3>
          <p className="mb-4">
            Research shows that structured cross-partisan dialogue reduces animosity by up to 30%.
            By engaging in this conversation, you contributed to:
          </p>
          <ul className="space-y-2">
            <li>✓ Breaking down echo chambers</li>
            <li>✓ Reducing political polarization</li>
            <li>✓ Building understanding across divides</li>
            <li>✓ Modeling constructive dialogue for others</li>
          </ul>
        </div>

        {/* Actions */}
        <div className="flex gap-4 flex-wrap justify-center">
          <button onClick={onBackToHome} className="btn-primary flex items-center gap-2">
            <Home className="w-5 h-5" />
            <span>Start New Conversation</span>
          </button>
          <button
            onClick={() => {
              const text = `I just completed a Bridge Protocol conversation with a quality score of ${qualityScore}/100! We bridged divides through evidence-based dialogue. #BridgeProtocol #Unity #Dialogue`;
              if (navigator.share) {
                navigator.share({ text });
              } else {
                navigator.clipboard.writeText(text);
                alert('Share text copied to clipboard!');
              }
            }}
            className="btn-secondary flex items-center gap-2"
          >
            <Share2 className="w-5 h-5" />
            <span>Share Results</span>
          </button>
        </div>

        {/* Footer */}
        <footer className="mt-12 text-center text-sm text-gray-500">
          <p>Built on UN mediation practices and conflict resolution science</p>
          <p className="mt-1">Every conversation brings us closer to a more unified world</p>
        </footer>
      </div>
    </div>
  );
}

export default ResultsPage;
