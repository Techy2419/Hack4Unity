import React from 'react';
import { MessageCircle, Users, TrendingUp, Shield, Brain, Target } from 'lucide-react';

function LandingPage({ onStart }) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
      {/* Hero Section */}
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-16">
          <div className="flex justify-center mb-6">
            <div className="bg-bridge-blue p-4 rounded-full">
              <MessageCircle className="w-16 h-16 text-white" />
            </div>
          </div>
          <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-bridge-blue to-bridge-green bg-clip-text text-transparent">
            Bridge Protocol
          </h1>
          <p className="text-xl text-gray-600 mb-2">
            Evidence-Based Dialogue for a Divided World
          </p>
          <p className="text-lg text-gray-500 max-w-2xl mx-auto mb-8">
            Built on UN mediation practices and conflict resolution science to foster genuine understanding across divides
          </p>
          <button onClick={onStart} className="btn-primary text-lg px-8 py-4">
            Start a Conversation
          </button>
        </div>

        {/* Problem Statement */}
        <div className="max-w-4xl mx-auto mb-16 card">
          <h2 className="text-2xl font-bold mb-4 text-center">The Challenge</h2>
          <p className="text-gray-700 text-center leading-relaxed">
            Political polarization has reached crisis levels. Echo chambers reinforce our existing beliefs,
            while social media algorithms optimize for engagement rather than understanding. Research shows that
            <span className="font-semibold text-bridge-blue"> algorithmic changes alone cannot reduce polarization</span> —
            we need structured, human-centered approaches based on professional mediation techniques.
          </p>
        </div>

        {/* How It Works */}
        <div className="max-w-6xl mx-auto mb-16">
          <h2 className="text-3xl font-bold mb-12 text-center">How Bridge Protocol Works</h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="card text-center">
              <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="w-8 h-8 text-bridge-blue" />
              </div>
              <h3 className="text-xl font-bold mb-3">1. Smart Matching</h3>
              <p className="text-gray-600">
                We pair you with someone who holds a different perspective on the same topic, creating opportunities for genuine dialogue.
              </p>
            </div>

            <div className="card text-center">
              <div className="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Brain className="w-8 h-8 text-bridge-green" />
              </div>
              <h3 className="text-xl font-bold mb-3">2. Active Listening</h3>
              <p className="text-gray-600">
                Before responding, you must accurately summarize what the other person said. Our AI verifies understanding.
              </p>
            </div>

            <div className="card text-center">
              <div className="bg-orange-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Shield className="w-8 h-8 text-bridge-orange" />
              </div>
              <h3 className="text-xl font-bold mb-3">3. AI Mediation</h3>
              <p className="text-gray-600">
                Real-time NLP detects inflammatory language and suggests de-escalation techniques used by professional mediators.
              </p>
            </div>
          </div>
        </div>

        {/* Evidence-Based Features */}
        <div className="max-w-4xl mx-auto mb-16 card bg-gradient-to-r from-blue-50 to-green-50">
          <h2 className="text-2xl font-bold mb-6 text-center">Grounded in Research</h2>
          <div className="space-y-4">
            <div className="flex items-start gap-4">
              <div className="bg-bridge-blue p-2 rounded-lg mt-1">
                <Target className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="font-bold mb-1">UN Mediation Techniques</h3>
                <p className="text-gray-600">
                  Active listening frameworks used in professional conflict resolution (Centre for Humanitarian Dialogue)
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="bg-bridge-green p-2 rounded-lg mt-1">
                <TrendingUp className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="font-bold mb-1">Proven Impact</h3>
                <p className="text-gray-600">
                  Technology-assisted mediation shows 30% increase in successful outcomes and 25% reduction in conflict duration
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="bg-bridge-orange p-2 rounded-lg mt-1">
                <Brain className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="font-bold mb-1">Random Exposure to Diverse Views</h3>
                <p className="text-gray-600">
                  Research shows that engaging with different perspectives reduces animosity when done in structured environments
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Impact Metrics */}
        <div className="max-w-4xl mx-auto mb-16">
          <h2 className="text-2xl font-bold mb-8 text-center">What We Measure</h2>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="card border-l-4 border-bridge-blue">
              <h3 className="font-bold text-lg mb-2">Understanding Accuracy</h3>
              <p className="text-gray-600">
                How well participants comprehend each other's viewpoints through summarization verification
              </p>
            </div>

            <div className="card border-l-4 border-bridge-green">
              <h3 className="font-bold text-lg mb-2">Bridging Language</h3>
              <p className="text-gray-600">
                Use of empathy markers, shared values, and collaborative framing
              </p>
            </div>

            <div className="card border-l-4 border-bridge-orange">
              <h3 className="font-bold text-lg mb-2">Common Ground Identified</h3>
              <p className="text-gray-600">
                Shared concerns and values discovered through AI analysis
              </p>
            </div>

            <div className="card border-l-4 border-red-500">
              <h3 className="font-bold text-lg mb-2">Conversation Quality</h3>
              <p className="text-gray-600">
                Overall score based on respect, understanding, and constructive dialogue
              </p>
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="text-center">
          <p className="text-xl mb-6 text-gray-700">
            Ready to bridge a divide?
          </p>
          <button onClick={onStart} className="btn-primary text-lg px-8 py-4">
            Begin Your Dialogue
          </button>
        </div>

        {/* Footer */}
        <footer className="mt-16 text-center text-gray-500 text-sm">
          <p>Built for Hack4Unity Hackathon</p>
          <p className="mt-2">
            Inspired by UN Digital Peacebuilding initiatives and conflict resolution research
          </p>
        </footer>
      </div>
    </div>
  );
}

export default LandingPage;
