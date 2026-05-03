import { Conversation, Message, ProductInstance } from '@/models';
import { generateAIResponse } from './ai';

export async function createConversation(projectId: string, productInstanceId: string, userId: string, title: string) {
  const conversation = await Conversation.create({
    projectId,
    productInstanceId,
    userId,
    title,
  });
  return conversation;
}

export async function getConversations(projectId: string, userId: string) {
  return await Conversation.find({ projectId, userId }).sort({ createdAt: -1 });
}

export async function getMessages(conversationId: string) {
  return await Message.find({ conversationId }).sort({ createdAt: 1 });
}

/** Returns messages only if the conversation belongs to the user and project. */
export async function getMessagesForUser(
  conversationId: string,
  projectId: string,
  userId: string,
) {
  const conversation = await Conversation.findOne({
    _id: conversationId,
    projectId,
    userId,
  });
  if (!conversation) return null;
  return Message.find({ conversationId }).sort({ createdAt: 1 });
}

export async function addMessageAndGetReply(
  projectId: string,
  conversationId: string,
  content: string,
  userId: string
) {
  // 1. Validate conversation belongs to user/project
  const conversation = await Conversation.findOne({ _id: conversationId, projectId, userId });
  if (!conversation) {
    throw new Error('Conversation not found or access denied');
  }

  // 2. Add User Message
  const userMessage = await Message.create({
    conversationId,
    role: 'user',
    content,
  });

  // 3. Get Product Instance to know integrations
  const productInstance = await ProductInstance.findById(conversation.productInstanceId);
  const integrations = productInstance?.integrations || [];

  // 4. Fetch conversation history for AI context (limit to last 10 for safety)
  const history = await Message.find({ conversationId }).sort({ createdAt: 1 }).limit(10);
  const chatMessages = history.map(m => ({ role: m.role as 'user' | 'assistant' | 'system', content: m.content }));

  // 5. Call AI Service
  const aiResponse = await generateAIResponse(chatMessages, integrations);

  // 6. Save AI Message
  const assistantMessage = await Message.create({
    conversationId,
    role: 'assistant',
    content: aiResponse.content,
    metadata: aiResponse.metadata,
  });

  return { userMessage, assistantMessage };
}
