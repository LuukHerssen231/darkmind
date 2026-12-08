import { ChatMessage } from './chat-types';

const DEMO_RESPONSES = [
  `This is a **demonstration response** from the DARKMIND AI Workspace. The backend is not yet connected, so I'm showing you how the chat interface works.

You can:
- Send messages and see them appear in the chat
- Switch between conversations in the sidebar
- Select different AI models from the dropdown
- Your conversations are saved to localStorage

When the real Model Gateway is connected, this will be replaced with actual AI responses.`,
  `I understand you're asking about "${(window as any).lastUserMessage || 'your message'}".

As a demo, I can't process your actual request, but here's what a real response might look like:

\`\`\`typescript
// Example code response
function greet(name: string): string {
  return \`Hello, \${name}!\`;
}
\`\`\`

**Key features of this chat interface:**
- Markdown rendering (code blocks, bold, italics)
- Message timestamps
- Copy to clipboard
- Model selection
- Conversation history

*This is a demo response. No real AI was consulted.*`,
  `Thanks for your message! In the real implementation, this would be processed by the **Model Gateway** which routes to your selected provider (Claude, GPT, Gemini, or local models).

The chat architecture supports:
- **Streaming responses** for real-time feel
- **Tool calling** for agent operations
- **Context management** across messages
- **Conversation branching** for exploration

Your conversation history is persisted locally via localStorage until the backend is ready.`,
  `I'm a **demo assistant** in the DARKMIND AI Workspace.

The chat you're using includes:
- 🎨 **Custom DARKMIND design system** (dark theme, purple/blue accents)
- 💾 **localStorage persistence** - conversations survive refresh
- 🔄 **Multi-model selector** - ready for Model Gateway integration
- 📱 **Responsive layout** - works on mobile to 4K
- ♿ **Accessibility** - keyboard navigation, screen readers

Once the FastAPI backend and Model Gateway are connected, this demo will be replaced with real AI interactions.`,
];

let responseIndex = 0;

export function generateDemoResponse(userMessage: string, modelId: string): ChatMessage {
  (window as any).lastUserMessage = userMessage;

  const response = DEMO_RESPONSES[responseIndex % DEMO_RESPONSES.length];
  responseIndex++;

  return {
    id: crypto.randomUUID(),
    role: 'assistant',
    content: response,
    timestamp: Date.now(),
    model: modelId,
    isDemo: true,
  };
}

export function generateStreamingDemoResponse(
  userMessage: string,
  modelId: string,
  onChunk: (chunk: string) => void,
  onComplete: (message: ChatMessage) => void
): () => void {
  (window as any).lastUserMessage = userMessage;

  const response = DEMO_RESPONSES[responseIndex % DEMO_RESPONSES.length];
  responseIndex++;

  let currentIndex = 0;
  const words = response.split(' ');

  const interval = setInterval(() => {
    if (currentIndex < words.length) {
      onChunk(words[currentIndex] + ' ');
      currentIndex++;
    } else {
      clearInterval(interval);
      const message: ChatMessage = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: response,
        timestamp: Date.now(),
        model: modelId,
        isDemo: true,
      };
      onComplete(message);
    }
  }, 30);

  return () => clearInterval(interval);
}