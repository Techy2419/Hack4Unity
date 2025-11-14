import React from 'react';
import { CheckCircle, AlertTriangle, Heart } from 'lucide-react';

function MessageBubble({ message }) {
  if (message.type === 'system') {
    return (
      <div className="flex justify-center">
        <div className="bg-gray-200 text-gray-700 px-4 py-2 rounded-full text-sm max-w-md text-center">
          {message.content}
        </div>
      </div>
    );
  }

  if (message.type === 'summary') {
    return (
      <div className={`flex ${message.isOwn ? 'justify-end' : 'justify-start'}`}>
        <div
          className={`max-w-md px-4 py-3 rounded-lg border-2 ${
            message.isOwn
              ? 'bg-green-50 border-green-300 ml-auto'
              : 'bg-blue-50 border-blue-300 mr-auto'
          }`}
        >
          <div className="flex items-center gap-2 mb-1">
            <CheckCircle className="w-4 h-4 text-green-600" />
            <span className="text-xs font-semibold text-gray-600">
              {message.isOwn ? 'You' : 'Partner'} summarized:
            </span>
          </div>
          <p className="text-sm italic text-gray-700">{message.content}</p>
        </div>
      </div>
    );
  }

  // Regular message
  return (
    <div className={`flex ${message.isOwn ? 'justify-end' : 'justify-start'}`}>
      <div className="max-w-md">
        <div
          className={`message-bubble ${
            message.isOwn ? 'message-own' : 'message-other'
          }`}
        >
          <p>{message.content}</p>
        </div>

        {/* Analysis indicators */}
        {message.analysis && !message.isOwn && (
          <div className="mt-1 flex items-center gap-2 text-xs">
            {message.analysis.isBridging && (
              <span className="flex items-center gap-1 text-green-600">
                <Heart className="w-3 h-3" />
                Bridging language
              </span>
            )}
            {message.analysis.isReflective && (
              <span className="flex items-center gap-1 text-blue-600">
                <CheckCircle className="w-3 h-3" />
                Reflective
              </span>
            )}
            {message.analysis.toxicityLevel === 'high' && (
              <span className="flex items-center gap-1 text-orange-600">
                <AlertTriangle className="w-3 h-3" />
                Tense
              </span>
            )}
          </div>
        )}

        <div className="text-xs text-gray-500 mt-1">
          {new Date(message.timestamp).toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit'
          })}
        </div>
      </div>
    </div>
  );
}

export default MessageBubble;
