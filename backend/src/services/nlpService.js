import Sentiment from 'sentiment';
import natural from 'natural';

const sentiment = new Sentiment();
const tokenizer = new natural.WordTokenizer();

/**
 * NLP Service for analyzing conversation quality and providing mediation guidance
 * Based on conflict resolution and active listening research
 */
class NLPService {
  constructor() {
    // Inflammatory language patterns
    this.inflammatoryPatterns = [
      /\b(stupid|idiot|moron|dumb)\b/i,
      /\b(always|never)\b.*\b(you|your)\b/i,
      /\byou\s+(don't|can't|won't)\b/i,
      /\ball\s+(you|your)\s+people\b/i,
      /\b(typical|just like|exactly what)\b/i,
    ];

    // Positive dialogue markers
    this.bridgingPatterns = [
      /\b(I understand|I hear|I see)\b/i,
      /\b(help me understand|tell me more|can you explain)\b/i,
      /\b(I feel|from my perspective|in my experience)\b/i,
      /\b(we both|common ground|agree that)\b/i,
      /\b(thank you|appreciate)\b/i,
    ];

    // Reflection indicators
    this.reflectionPatterns = [
      /\bso what (you're saying|I'm hearing)\b/i,
      /\bit sounds like\b/i,
      /\bif I understand correctly\b/i,
      /\byou mentioned that\b/i,
    ];
  }

  /**
   * Analyze message tone and provide real-time feedback
   */
  analyzeMessage(message) {
    const sentimentScore = sentiment.analyze(message);
    const tokens = tokenizer.tokenize(message.toLowerCase());

    const analysis = {
      sentiment: sentimentScore.score,
      comparative: sentimentScore.comparative,
      isInflammatory: false,
      isBridging: false,
      isReflective: false,
      suggestions: [],
      toxicityLevel: 'low', // low, medium, high
    };

    // Check for inflammatory language
    for (const pattern of this.inflammatoryPatterns) {
      if (pattern.test(message)) {
        analysis.isInflammatory = true;
        break;
      }
    }

    // Check for bridging language
    for (const pattern of this.bridgingPatterns) {
      if (pattern.test(message)) {
        analysis.isBridging = true;
        break;
      }
    }

    // Check for reflection
    for (const pattern of this.reflectionPatterns) {
      if (pattern.test(message)) {
        analysis.isReflective = true;
        break;
      }
    }

    // Determine toxicity level
    if (analysis.isInflammatory || sentimentScore.comparative < -2) {
      analysis.toxicityLevel = 'high';
    } else if (sentimentScore.comparative < -0.5) {
      analysis.toxicityLevel = 'medium';
    }

    // Generate suggestions
    if (analysis.toxicityLevel === 'high') {
      analysis.suggestions.push({
        type: 'reframe',
        message: 'This message may escalate the conversation. Try using "I feel" statements instead of "you" accusations.',
        alternative: this.suggestReframe(message)
      });
    }

    if (!analysis.isBridging && !analysis.isReflective) {
      analysis.suggestions.push({
        type: 'empathy',
        message: 'Consider acknowledging the other person\'s perspective before sharing yours.',
        prompts: [
          'I hear that you...',
          'Help me understand...',
          'From your perspective...'
        ]
      });
    }

    return analysis;
  }

  /**
   * Verify that a summary captures the key points of the original message
   */
  verifySummary(original, summary) {
    const originalTokens = new Set(tokenizer.tokenize(original.toLowerCase()));
    const summaryTokens = new Set(tokenizer.tokenize(summary.toLowerCase()));

    // Remove common words
    const stopWords = new Set(['the', 'a', 'an', 'and', 'or', 'but', 'is', 'are', 'was', 'were', 'i', 'you']);
    const originalFiltered = [...originalTokens].filter(t => !stopWords.has(t) && t.length > 2);
    const summaryFiltered = [...summaryTokens].filter(t => !stopWords.has(t) && t.length > 2);

    // Calculate overlap
    const overlap = summaryFiltered.filter(token => originalFiltered.includes(token));
    const overlapRatio = overlap.length / Math.max(originalFiltered.length, 1);

    // Check length - minimum is proportional to original message
    const lengthRatio = summary.length / original.length;
    const isAppropriateLength = lengthRatio >= 0.3 && lengthRatio <= 1.5;

    // For short messages, require at least 10 chars; for longer ones, 30% of original
    const minSummaryLength = Math.min(10, original.length * 0.3);

    return {
      isValid: overlapRatio >= 0.3 && isAppropriateLength && summary.length >= minSummaryLength,
      overlapRatio,
      lengthRatio,
      feedback: this.getSummaryFeedback(overlapRatio, isAppropriateLength, summary.length)
    };
  }

  /**
   * Suggest alternative framing for inflammatory messages
   */
  suggestReframe(message) {
    // Simple reframing rules
    let reframed = message
      .replace(/\byou\s+(are|'re)\s+/gi, 'I feel that ')
      .replace(/\byou\s+(always|never)\s+/gi, 'Sometimes it seems like ')
      .replace(/\bstupid|idiot|moron|dumb\b/gi, 'concerning');

    return reframed !== message ? reframed : null;
  }

  /**
   * Get feedback on summary quality
   */
  getSummaryFeedback(overlapRatio, isAppropriateLength, length) {
    if (length < 10) {
      return 'Your summary is too short. Add a few more words to show you understood.';
    }
    if (!isAppropriateLength) {
      return 'Try matching the length of the original message more closely.';
    }
    if (overlapRatio < 0.2) {
      return 'Your summary seems to miss key points. Try to use similar language to show understanding.';
    }
    if (overlapRatio < 0.3) {
      return 'Your summary captures some points but could be more complete.';
    }
    return 'Good summary! You\'ve captured the key points.';
  }

  /**
   * Identify common ground between two messages
   */
  findCommonGround(message1, message2) {
    const tokens1 = new Set(tokenizer.tokenize(message1.toLowerCase()));
    const tokens2 = new Set(tokenizer.tokenize(message2.toLowerCase()));

    const commonTokens = [...tokens1].filter(token => tokens2.has(token));

    // Look for shared values or concerns
    const valueWords = ['fair', 'justice', 'safety', 'freedom', 'family', 'community', 'future', 'children', 'security', 'peace', 'prosperity'];
    const sharedValues = commonTokens.filter(token => valueWords.includes(token));

    return {
      commonWords: commonTokens,
      sharedValues,
      hasCommonGround: sharedValues.length > 0 || commonTokens.length > 5
    };
  }

  /**
   * Generate mediation prompts based on conversation state
   */
  getMediationPrompts(conversationHistory) {
    const prompts = [];

    if (conversationHistory.length < 3) {
      prompts.push('Share what matters most to you about this topic.');
    }

    const recentMessages = conversationHistory.slice(-4);
    const hasHighTension = recentMessages.some(msg =>
      msg.analysis?.toxicityLevel === 'high'
    );

    if (hasHighTension) {
      prompts.push('Take a breath. What do you think the other person cares most about?');
      prompts.push('What would it look like if you both got what you needed?');
    } else {
      prompts.push('What concerns do you share?');
      prompts.push('Where do you see potential for agreement?');
    }

    return prompts;
  }
}

export default new NLPService();
