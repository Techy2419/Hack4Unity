import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import conversationService from './services/conversationService.js';
import nlpService from './services/nlpService.js';

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    methods: ['GET', 'POST']
  }
});

app.use(cors());
app.use(express.json());

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'Bridge Protocol API is running' });
});

// Topics endpoint
app.get('/api/topics', (req, res) => {
  const topics = [
    {
      id: 'climate-action',
      title: 'Climate Action',
      description: 'How should we address climate change?',
      stances: [
        { id: 'government-led', label: 'Government regulation is key' },
        { id: 'market-driven', label: 'Market solutions work best' }
      ]
    },
    {
      id: 'immigration',
      title: 'Immigration Policy',
      description: 'What should immigration policy look like?',
      stances: [
        { id: 'open-borders', label: 'More open immigration' },
        { id: 'stricter-control', label: 'Stricter border control' }
      ]
    },
    {
      id: 'healthcare',
      title: 'Healthcare System',
      description: 'How should healthcare be provided?',
      stances: [
        { id: 'universal', label: 'Universal government healthcare' },
        { id: 'private', label: 'Private market healthcare' }
      ]
    },
    {
      id: 'education',
      title: 'Education Funding',
      description: 'How should education be funded and structured?',
      stances: [
        { id: 'public-investment', label: 'Increase public investment' },
        { id: 'school-choice', label: 'Expand school choice/vouchers' }
      ]
    },
    {
      id: 'tech-regulation',
      title: 'Tech Regulation',
      description: 'How should big tech companies be regulated?',
      stances: [
        { id: 'more-regulation', label: 'Stronger government regulation' },
        { id: 'self-regulation', label: 'Industry self-regulation' }
      ]
    }
  ];

  res.json(topics);
});

// Socket.io connection handling
io.on('connection', (socket) => {
  console.log(`User connected: ${socket.id}`);

  // Join matching queue
  socket.on('join_queue', (userProfile) => {
    console.log(`User ${socket.id} joining queue:`, userProfile);

    conversationService.addToQueue(socket.id, userProfile);

    // Try to find a match
    const match = conversationService.findMatch(socket.id);

    if (match) {
      // Notify both users
      const conversation = conversationService.getConversation(match.conversationId);

      conversation.participants.forEach(participant => {
        const partnerData = conversation.participants.find(p => p.userId !== participant.userId);

        io.to(participant.userId).emit('match_found', {
          conversationId: match.conversationId,
          topic: conversation.topic,
          partner: {
            stance: partnerData.profile.stance,
            stanceLabel: partnerData.profile.stanceLabel
          }
        });
      });
    } else {
      socket.emit('waiting_for_match', {
        message: 'Looking for someone with a different perspective...',
        queuePosition: conversationService.waitingUsers.length
      });
    }
  });

  // Leave queue
  socket.on('leave_queue', () => {
    conversationService.removeFromQueue(socket.id);
    socket.emit('left_queue');
  });

  // Send message
  socket.on('send_message', ({ conversationId, message }) => {
    console.log(`Message in conversation ${conversationId}:`, message);

    // Check if user needs to summarize first
    const needsSummary = conversationService.needsSummary(conversationId, socket.id);

    if (needsSummary) {
      const messageToSummarize = conversationService.getMessageToSummarize(conversationId, socket.id);
      socket.emit('summary_required', {
        message: 'Before responding, please show you understood what was said.',
        originalMessage: messageToSummarize
      });
      return;
    }

    const messageObj = conversationService.addMessage(conversationId, socket.id, message);

    if (messageObj) {
      const conversation = conversationService.getConversation(conversationId);

      // Broadcast to all participants
      conversation.participants.forEach(participant => {
        io.to(participant.userId).emit('new_message', {
          messageId: messageObj.id,
          userId: messageObj.userId,
          message: messageObj.message,
          timestamp: messageObj.timestamp,
          analysis: messageObj.analysis,
          isOwn: participant.userId === socket.id
        });
      });

      // Send mediation prompts if needed
      if (messageObj.analysis?.toxicityLevel === 'high') {
        const prompts = nlpService.getMediationPrompts(conversation.messages);

        conversation.participants.forEach(participant => {
          io.to(participant.userId).emit('mediation_prompt', {
            prompts,
            reason: 'tension_detected'
          });
        });
      }
    }
  });

  // Submit summary
  socket.on('submit_summary', ({ conversationId, summary, originalMessageId }) => {
    console.log(`Summary submitted in conversation ${conversationId}`);

    const verification = conversationService.processSummary(
      conversationId,
      socket.id,
      summary,
      originalMessageId
    );

    socket.emit('summary_verification', verification);

    if (verification.isValid) {
      const conversation = conversationService.getConversation(conversationId);

      // Notify both participants
      conversation.participants.forEach(participant => {
        io.to(participant.userId).emit('summary_accepted', {
          userId: socket.id,
          summary,
          originalMessageId,
          isOwn: participant.userId === socket.id
        });
      });
    }
  });

  // Get conversation metrics
  socket.on('get_metrics', (conversationId) => {
    const metrics = conversationService.getMetrics(conversationId);
    socket.emit('metrics_update', metrics);
  });

  // End conversation
  socket.on('end_conversation', (conversationId) => {
    const report = conversationService.endConversation(conversationId);

    if (report) {
      const conversation = conversationService.getConversation(conversationId);

      // Send final report to both participants
      if (conversation) {
        conversation.participants.forEach(participant => {
          io.to(participant.userId).emit('conversation_ended', report);
        });
      }
    }
  });

  // Disconnect
  socket.on('disconnect', () => {
    console.log(`User disconnected: ${socket.id}`);

    // Remove from queue if waiting
    conversationService.removeFromQueue(socket.id);

    // Handle active conversation disconnect
    const session = conversationService.getUserSession(socket.id);
    if (session && session.conversationId) {
      const conversation = conversationService.getConversation(session.conversationId);

      if (conversation) {
        // Notify other participant
        const otherParticipant = conversation.participants.find(p => p.userId !== socket.id);
        if (otherParticipant) {
          io.to(otherParticipant.userId).emit('partner_disconnected', {
            message: 'Your conversation partner has disconnected.'
          });
        }

        // End conversation
        conversationService.endConversation(session.conversationId);
      }
    }
  });
});

const PORT = process.env.PORT || 3001;

httpServer.listen(PORT, () => {
  console.log(`
  ╔═══════════════════════════════════════════════════════════╗
  ║                                                           ║
  ║           🌉 Bridge Protocol API Server                  ║
  ║                                                           ║
  ║   Evidence-based dialogue platform for bridging divides  ║
  ║                                                           ║
  ║   Server running on port ${PORT}                            ║
  ║   WebSocket endpoint: ws://localhost:${PORT}                ║
  ║                                                           ║
  ╚═══════════════════════════════════════════════════════════╝
  `);
});
