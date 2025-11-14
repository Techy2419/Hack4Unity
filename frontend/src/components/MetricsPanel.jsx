import React from 'react';
import { X, TrendingUp, MessageCircle, Heart, AlertTriangle, Award } from 'lucide-react';

function MetricsPanel({ metrics, onClose }) {
  const formatDuration = (ms) => {
    const minutes = Math.floor(ms / 60000);
    const seconds = Math.floor((ms % 60000) / 1000);
    return `${minutes}m ${seconds}s`;
  };

  const getQualityColor = (score) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-blue-600';
    if (score >= 40) return 'text-orange-600';
    return 'text-red-600';
  };

  const getQualityLabel = (score) => {
    if (score >= 80) return 'Excellent';
    if (score >= 60) return 'Good';
    if (score >= 40) return 'Fair';
    return 'Needs Improvement';
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between">
          <h2 className="text-2xl font-bold">Conversation Metrics</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Overall Quality Score */}
          {metrics.qualityScore !== undefined && (
            <div className="card bg-gradient-to-br from-blue-50 to-green-50 border-2 border-blue-200">
              <div className="flex items-center gap-4">
                <div className="bg-white p-4 rounded-full">
                  <Award className={`w-12 h-12 ${getQualityColor(metrics.qualityScore)}`} />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-gray-600 mb-1">Overall Quality Score</h3>
                  <div className="flex items-baseline gap-2">
                    <span className={`text-4xl font-bold ${getQualityColor(metrics.qualityScore)}`}>
                      {metrics.qualityScore}
                    </span>
                    <span className="text-2xl text-gray-400">/100</span>
                  </div>
                  <p className={`text-sm font-medium ${getQualityColor(metrics.qualityScore)}`}>
                    {getQualityLabel(metrics.qualityScore)}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Key Metrics Grid */}
          <div className="grid md:grid-cols-2 gap-4">
            <div className="card border-l-4 border-bridge-blue">
              <div className="flex items-center gap-3 mb-2">
                <TrendingUp className="w-5 h-5 text-bridge-blue" />
                <h3 className="font-bold">Understanding Accuracy</h3>
              </div>
              <p className="text-3xl font-bold text-bridge-blue">
                {metrics.averageSummarizationAccuracy || 0}%
              </p>
              <p className="text-sm text-gray-600 mt-1">
                How well you understood each other
              </p>
            </div>

            <div className="card border-l-4 border-bridge-green">
              <div className="flex items-center gap-3 mb-2">
                <Heart className="w-5 h-5 text-bridge-green" />
                <h3 className="font-bold">Bridging Language</h3>
              </div>
              <p className="text-3xl font-bold text-bridge-green">
                {metrics.bridgingLanguageCount || 0}
              </p>
              <p className="text-sm text-gray-600 mt-1">
                Empathy and understanding markers
              </p>
            </div>

            <div className="card border-l-4 border-gray-400">
              <div className="flex items-center gap-3 mb-2">
                <MessageCircle className="w-5 h-5 text-gray-600" />
                <h3 className="font-bold">Messages Exchanged</h3>
              </div>
              <p className="text-3xl font-bold text-gray-600">
                {metrics.messageCount || 0}
              </p>
              <p className="text-sm text-gray-600 mt-1">
                Total conversation length
              </p>
            </div>

            <div className="card border-l-4 border-orange-400">
              <div className="flex items-center gap-3 mb-2">
                <AlertTriangle className="w-5 h-5 text-orange-600" />
                <h3 className="font-bold">Tension Events</h3>
              </div>
              <p className="text-3xl font-bold text-orange-600">
                {metrics.toxicityEvents || 0}
              </p>
              <p className="text-sm text-gray-600 mt-1">
                Moments requiring de-escalation
              </p>
            </div>
          </div>

          {/* Duration */}
          {metrics.duration && (
            <div className="card bg-gray-50">
              <h3 className="font-bold mb-2">Conversation Duration</h3>
              <p className="text-xl text-gray-700">{formatDuration(metrics.duration)}</p>
            </div>
          )}

          {/* Insights */}
          <div className="card bg-blue-50">
            <h3 className="font-bold mb-3">Insights</h3>
            <div className="space-y-2 text-sm text-gray-700">
              {metrics.averageSummarizationAccuracy >= 70 && (
                <p>✓ You demonstrated strong active listening skills</p>
              )}
              {metrics.bridgingLanguageCount >= 3 && (
                <p>✓ You used empathetic language to build bridges</p>
              )}
              {metrics.toxicityEvents === 0 && (
                <p>✓ The conversation remained respectful throughout</p>
              )}
              {metrics.messageCount >= 10 && (
                <p>✓ You engaged in substantive back-and-forth dialogue</p>
              )}
              {metrics.averageSummarizationAccuracy < 50 && (
                <p>⚠ Focus on capturing the other person's key points more accurately</p>
              )}
              {metrics.bridgingLanguageCount < 2 && (
                <p>⚠ Try using more phrases like "I understand" or "tell me more"</p>
              )}
            </div>
          </div>
        </div>

        <div className="border-t px-6 py-4">
          <button onClick={onClose} className="btn-primary w-full">
            Continue Conversation
          </button>
        </div>
      </div>
    </div>
  );
}

export default MetricsPanel;
