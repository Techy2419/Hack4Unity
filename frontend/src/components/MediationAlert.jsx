import React from 'react';
import { Lightbulb, X } from 'lucide-react';

function MediationAlert({ prompts, onDismiss }) {
  return (
    <div className="bg-gradient-to-r from-orange-50 to-yellow-50 border-b border-orange-200">
      <div className="container mx-auto px-4 py-4 max-w-4xl">
        <div className="flex items-start gap-3">
          <div className="bg-orange-100 p-2 rounded-lg">
            <Lightbulb className="w-5 h-5 text-orange-600" />
          </div>
          <div className="flex-1">
            <h4 className="font-bold text-gray-900 mb-2">Mediation Suggestion</h4>
            <p className="text-sm text-gray-700 mb-2">
              The conversation might benefit from taking a step back. Consider:
            </p>
            <ul className="space-y-1">
              {prompts.map((prompt, idx) => (
                <li key={idx} className="text-sm text-gray-800 pl-4 border-l-2 border-orange-300">
                  {prompt}
                </li>
              ))}
            </ul>
          </div>
          <button
            onClick={onDismiss}
            className="text-gray-500 hover:text-gray-700"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}

export default MediationAlert;
