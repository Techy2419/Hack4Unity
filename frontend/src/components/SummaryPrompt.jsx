import React from 'react';
import { Send, CheckCircle, XCircle } from 'lucide-react';

function SummaryPrompt({ message, summaryInput, setSummaryInput, onSubmit, feedback }) {
  return (
    <div className="bg-blue-50 border-t-4 border-bridge-blue shadow-lg">
      <div className="container mx-auto px-4 py-6 max-w-4xl">
        <div className="mb-4">
          <h3 className="font-bold text-lg mb-2 flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-bridge-blue" />
            Active Listening Required
          </h3>
          <p className="text-sm text-gray-700 mb-3">
            Before you can respond, please show you understood what was said. Summarize this message in your own words:
          </p>
          <div className="bg-white p-4 rounded-lg border border-blue-200 mb-4">
            <p className="text-gray-800">{message.message}</p>
          </div>
        </div>

        {feedback && (
          <div
            className={`mb-4 p-3 rounded-lg flex items-start gap-2 ${
              feedback.isValid
                ? 'bg-green-50 border border-green-200'
                : 'bg-orange-50 border border-orange-200'
            }`}
          >
            {feedback.isValid ? (
              <CheckCircle className="w-5 h-5 text-green-600 mt-0.5" />
            ) : (
              <XCircle className="w-5 h-5 text-orange-600 mt-0.5" />
            )}
            <div>
              <p className={`text-sm ${feedback.isValid ? 'text-green-800' : 'text-orange-800'}`}>
                {feedback.feedback}
              </p>
              {!feedback.isValid && (
                <p className="text-xs text-orange-600 mt-1">
                  Try again - capture the key points they made.
                </p>
              )}
            </div>
          </div>
        )}

        <form onSubmit={onSubmit} className="flex gap-2">
          <input
            type="text"
            value={summaryInput}
            onChange={(e) => setSummaryInput(e.target.value)}
            placeholder="In other words, you're saying that..."
            className="flex-1 px-4 py-3 border border-blue-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-bridge-blue"
            autoFocus
          />
          <button
            type="submit"
            disabled={!summaryInput.trim()}
            className="btn-primary flex items-center gap-2"
          >
            <Send className="w-5 h-5" />
            <span>Submit</span>
          </button>
        </form>

        <div className="mt-3 bg-white rounded-lg p-3 border border-blue-200">
          <p className="text-xs font-semibold text-gray-700 mb-1">Tips for good summaries:</p>
          <ul className="text-xs text-gray-600 space-y-1">
            <li>• Use similar language to show you heard them</li>
            <li>• Capture their main points, not every detail</li>
            <li>• Start with "So you're saying..." or "It sounds like..."</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

export default SummaryPrompt;
