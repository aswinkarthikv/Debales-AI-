interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export async function generateAIResponse(
  messages: ChatMessage[],
  integrations: string[]
): Promise<{ content: string; metadata?: Record<string, unknown> }> {
  const apiKey = process.env.GEMINI_API_KEY || process.env.OPENROUTER_API_KEY;
  
  const systemPrompt = `You are a helpful AI assistant. You have access to the following integrations: ${integrations.join(', ')}. If the user asks about Shopify or CRM, simulate an action using those integrations.`;
  
  const fullMessages: ChatMessage[] = [
    { role: 'system', content: systemPrompt },
    ...messages,
  ];

  if (!apiKey) {
    // Fallback if no API key is provided
    return simulateMockAIResponse(messages, integrations);
  }

  try {
    if (process.env.GEMINI_API_KEY) {
      return await callGeminiAPI(fullMessages, apiKey);
    }
    if (process.env.OPENROUTER_API_KEY) {
      return await callOpenRouterAPI(fullMessages, apiKey);
    }
  } catch (error) {
    console.error('AI API Error:', error);
    const msg = error instanceof Error ? error.message : '';
    if (msg.includes('429')) {
      const fallback = simulateMockAIResponse(messages, integrations);
      return {
        content: `[Rate limited — mock fallback]\n\n${fallback.content}\n\nDebug: ${msg}`,
        metadata: { ...(fallback.metadata ?? {}), fallback: 'rate_limit' },
      };
    }
    return {
      content:
        'I apologize, but I encountered an error connecting to the AI service. Please try again later.',
    };
  }
  
  return simulateMockAIResponse(messages, integrations);
}

async function callGeminiAPI(messages: ChatMessage[], apiKey: string) {
  const model = 'gemini-2.5-flash';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

  const systemText = messages.find((m) => m.role === 'system')?.content ?? '';
  const contents = messages
    .filter((m) => m.role !== 'system')
    .map((m, i) => {
      const text =
        m.role === 'user' && i === 0 && systemText
          ? `${systemText}\n\n${m.content}`
          : m.content;
      return {
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text }],
      };
    });

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ contents }),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    throw new Error(`Gemini API error: ${response.status} ${errText}`);
  }

  const data = await response.json();
  const parts = data.candidates?.[0]?.content?.parts || [];
  let textParts = parts.filter((p: Record<string, unknown>) => p.text).map((p: Record<string, unknown>) => p.text as string);
  
  const functionCalls = parts.filter((p: Record<string, unknown>) => p.functionCall).map((p: Record<string, unknown>) => {
    const fCall = p.functionCall as { name: string };
    return `[System: Simulated integration action -> ${fCall.name}]`;
  });
  if (functionCalls.length > 0) {
    textParts = [...textParts, ...functionCalls];
  }
  
  const text = textParts.length > 0 ? textParts.join('\\n\\n') : `No response generated. Data: ${JSON.stringify(data)}`;
  return { content: text };
}

async function callOpenRouterAPI(messages: ChatMessage[], apiKey: string) {
  const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'mistralai/mistral-7b-instruct:free',
      messages: messages,
    }),
  });

  if (!response.ok) {
    throw new Error(`OpenRouter API error: ${response.status}`);
  }

  const data = await response.json();
  const text = data.choices?.[0]?.message?.content || 'No response generated.';
  return { content: text };
}

function simulateMockAIResponse(messages: ChatMessage[], integrations: string[]) {
  const lastUserMessage = [...messages].reverse().find(m => m.role === 'user')?.content.toLowerCase() || '';
  
  if (integrations.includes('shopify') && (lastUserMessage.includes('order') || lastUserMessage.includes('shopify'))) {
    return {
      content: 'I have checked your Shopify integration. The last order #1234 was shipped today.',
      metadata: { action: 'integration_call', integration: 'shopify' }
    };
  }
  
  if (integrations.includes('crm') && (lastUserMessage.includes('customer') || lastUserMessage.includes('crm'))) {
    return {
      content: 'I pulled up the customer from our CRM. They have been a client since 2021 and their health score is 95/100.',
      metadata: { action: 'integration_call', integration: 'crm' }
    };
  }

  return {
    content: `(Mock Mode) I received your message. You have ${integrations.length} active integrations: ${integrations.join(', ')}. Please configure an API key in .env.local for real responses.`,
  };
}
