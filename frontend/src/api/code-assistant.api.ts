const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export interface CodeAssistantRequest {
  prompt: string;
  code: string;
  language: string;
}

export interface CodeAssistantResponse {
  success: boolean;
  provider?: 'ollama' | 'fallback';
  model?: string;
  reply?: string;
  warning?: string;
  error?: string;
}

export const askCodeAssistant = async (payload: CodeAssistantRequest): Promise<CodeAssistantResponse> => {
  const response = await fetch(`${API_BASE_URL}/api/code-assistant/chat`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(payload)
  });

  const data = await response.json() as CodeAssistantResponse;

  if (!response.ok || !data.success) {
    throw new Error(data.error || `Code assistant request failed: ${response.status}`);
  }

  return data;
};
