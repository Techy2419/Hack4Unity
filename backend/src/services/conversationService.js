import { v4 as uuidv4 } from 'uuid';
import nlpService from './nlpService.js';

/**
 * Manages conversation sessions, matching, and state
 */
class ConversationService {
  constructor() {
    this.waitingUsers = []; // Users waiting to be matched
    this.activeConversations = new Map(); // conversationId -> conversation data
    this.userSessions = new Map(); // userId -> session data
  }

  /**
   * Add user to matching queue
   */
  addToQueue(userId, userProfile) {
    const existingIndex = this.waitingUsers.findIndex(u => u.userId === userId);
    if (existingIndex !== -1) {
      this.waitingUsers.splice(existingIndex, 1);
    }

    this.waitingUsers.push({
      userId,
      profile: userProfile,
      joinedAt: Date.now()
    });

    this.userSessions.set(userId, {
      userId,
      status: 'waiting',
      joinedQueueAt: Date.now()
    });
  }

  /**
   * Match users with different perspectives on the same topic
   */
  findMatch(userId) {
    const user = this.waitingUsers.find(u => u.userId === userId);
    if (!user) return null;

    // Find someone with a different stance on the same topic
    const match = this.waitingUsers.find(u =>
      u.userId !== userId &&
      u.profile.topic === user.profile.topic &&
      u.profile.stance !== user.profile.stance
    );

    if (match) {
      // Remove both from waiting queue
      this.waitingUsers = this.waitingUsers.filter(
        u => u.userId !== userId && u.userId !== match.userId
      );

      // Create conversation
      const conversationId = uuidv4();
      const conversation = {
        id: conversationId,
        participants: [
          { userId: user.userId, profile: user.profile },
          { userId: match.userId, profile: match.profile }
        ],
        topic: user.profile.topic,
        messages: [],
        startedAt: Date.now(),
        phase: 'introduction', // introduction, dialogue, reflection
        metrics: {
          messageCount: 0,
          summarizationAccuracy: [],
          toxicityEvents: 0,
          bridgingLanguageCount: 0
        },
        requiresSummary: new Map() // userId -> boolean
      };

      this.activeConversations.set(conversationId, conversation);

      // Update user sessions
      this.userSessions.set(user.userId, {
        userId: user.userId,
        conversationId,
        status: 'in_conversation'
      });
      this.userSessions.set(match.userId, {
        userId: match.userId,
        conversationId,
        status: 'in_conversation'
      });

      return {
        conversationId,
        partner: match.profile
      };
    }

    return null;
  }

  /**
   * Get conversation by ID
   */
  getConversation(conversationId) {
    return this.activeConversations.get(conversationId);
  }

  /**
   * Add message to conversation with NLP analysis
   */
  addMessage(conversationId, userId, message, messageType = 'message') {
    const conversation = this.activeConversations.get(conversationId);
    if (!conversation) return null;

    // Analyze message
    const analysis = messageType === 'message' ? nlpService.analyzeMessage(message) : null;

    const messageObj = {
      id: uuidv4(),
      userId,
      message,
      type: messageType, // 'message' or 'summary'
      timestamp: Date.now(),
      analysis
    };

    conversation.messages.push(messageObj);
    conversation.metrics.messageCount++;

    // Update metrics
    if (analysis) {
      if (analysis.toxicityLevel === 'high') {
        conversation.metrics.toxicityEvents++;
      }
      if (analysis.isBridging) {
        conversation.metrics.bridgingLanguageCount++;
      }
    }

    // Active listening rule: After receiving a message, the other person must summarize
    // EXCEPT for very short messages or highly toxic ones (AI handles those)
    if (messageType === 'message') {
      const otherParticipant = conversation.participants.find(p => p.userId !== userId);
      if (otherParticipant) {
        // Skip summarization for short messages (< 20 chars) or highly toxic messages
        const skipSummarization = message.length < 20 || (analysis && analysis.toxicityLevel === 'high');

        if (!skipSummarization) {
          conversation.requiresSummary.set(otherParticipant.userId, messageObj.id);
        }
      }
    }

    return messageObj;
  }

  /**
   * Verify and process a summary
   */
  processSummary(conversationId, userId, summary, originalMessageId) {
    const conversation = this.activeConversations.get(conversationId);
    if (!conversation) return null;

    // Find the original message
    const originalMessage = conversation.messages.find(m => m.id === originalMessageId);
    if (!originalMessage) return { isValid: false, feedback: 'Original message not found' };

    // Verify summary quality
    const verification = nlpService.verifySummary(originalMessage.message, summary);

    // Record the summary
    const summaryObj = {
      id: uuidv4(),
      userId,
      summary,
      originalMessageId,
      timestamp: Date.now(),
      verification
    };

    conversation.messages.push({
      ...summaryObj,
      type: 'summary'
    });

    // Update metrics
    conversation.metrics.summarizationAccuracy.push(verification.overlapRatio);

    // Clear the summary requirement
    if (verification.isValid) {
      conversation.requiresSummary.delete(userId);
    }

    return verification;
  }

  /**
   * Check if user needs to summarize before sending next message
   */
  needsSummary(conversationId, userId) {
    const conversation = this.activeConversations.get(conversationId);
    if (!conversation) return false;
    return conversation.requiresSummary.has(userId);
  }

  /**
   * Get the message that needs to be summarized
   */
  getMessageToSummarize(conversationId, userId) {
    const conversation = this.activeConversations.get(conversationId);
    if (!conversation) return null;

    const messageId = conversation.requiresSummary.get(userId);
    if (!messageId) return null;

    return conversation.messages.find(m => m.id === messageId);
  }

  /**
   * Get conversation metrics for dashboard
   */
  getMetrics(conversationId) {
    const conversation = this.activeConversations.get(conversationId);
    if (!conversation) return null;

    const avgSummarizationAccuracy = conversation.metrics.summarizationAccuracy.length > 0
      ? conversation.metrics.summarizationAccuracy.reduce((a, b) => a + b, 0) / conversation.metrics.summarizationAccuracy.length
      : 0;

    return {
      messageCount: conversation.metrics.messageCount,
      averageSummarizationAccuracy: Math.round(avgSummarizationAccuracy * 100),
      toxicityEvents: conversation.metrics.toxicityEvents,
      bridgingLanguageCount: conversation.metrics.bridgingLanguageCount,
      duration: Date.now() - conversation.startedAt
    };
  }

  /**
   * End conversation and generate final report
   */
  endConversation(conversationId) {
    const conversation = this.activeConversations.get(conversationId);
    if (!conversation) return null;

    const metrics = this.getMetrics(conversationId);

    // Find common ground
    const messages = conversation.messages.filter(m => m.type === 'message');
    let commonGround = { hasCommonGround: false, sharedValues: [] };

    if (messages.length >= 2) {
      const msg1 = messages[0]?.message || '';
      const msg2 = messages[1]?.message || '';
      commonGround = nlpService.findCommonGround(msg1, msg2);
    }

    const report = {
      conversationId,
      topic: conversation.topic,
      duration: metrics.duration,
      metrics: {
        ...metrics,
        qualityScore: this.calculateQualityScore(conversation, metrics)
      },
      commonGround,
      endedAt: Date.now()
    };

    // Clean up
    conversation.participants.forEach(p => {
      this.userSessions.delete(p.userId);
    });
    this.activeConversations.delete(conversationId);

    return report;
  }

  /**
   * Calculate overall conversation quality score
   */
  calculateQualityScore(conversation, metrics) {
    let score = 50; // Base score

    // Reward summarization accuracy
    score += metrics.averageSummarizationAccuracy * 0.3;

    // Reward bridging language
    score += Math.min(metrics.bridgingLanguageCount * 5, 20);

    // Penalize toxicity
    score -= metrics.toxicityEvents * 10;

    // Reward message exchange
    score += Math.min(metrics.messageCount * 2, 20);

    return Math.max(0, Math.min(100, Math.round(score)));
  }

  /**
   * Remove user from queue
   */
  removeFromQueue(userId) {
    this.waitingUsers = this.waitingUsers.filter(u => u.userId !== userId);
    const session = this.userSessions.get(userId);
    if (session && session.status === 'waiting') {
      this.userSessions.delete(userId);
    }
  }

  /**
   * Get user's current session
   */
  getUserSession(userId) {
    return this.userSessions.get(userId);
  }
}

export default new ConversationService();
