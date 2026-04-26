// API Configuration
const API_BASE_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

export const API_ENDPOINTS = {
  upload: `${API_BASE_URL}/api/upload`,
  ask: `${API_BASE_URL}/api/ask`,
  query: `${API_BASE_URL}/api/query`,
  // Auth
  googleAuth: `${API_BASE_URL}/api/auth/google`,
  me: `${API_BASE_URL}/api/auth/me`,
  // User data
  documents: `${API_BASE_URL}/api/user/documents`,
  chats: `${API_BASE_URL}/api/user/chats`,
  history: `${API_BASE_URL}/api/user/history`,
};

// Token management
export const getToken = () => localStorage.getItem("auth_token");
export const setToken = (token: string) => localStorage.setItem("auth_token", token);
export const removeToken = () => localStorage.removeItem("auth_token");

// Auth headers
const authHeaders = () => {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
};

// Upload document and get summary + details
export interface UploadResponse {
  status: string;
  doc_id: string;
  chunks_created: number;
  summary: string;
  details: Record<string, unknown>;
}

export async function uploadDocument(file: File): Promise<UploadResponse> {
  const formData = new FormData();
  formData.append("file", file);

  try {
    const response = await fetch(API_ENDPOINTS.upload, {
      method: "POST",
      headers: authHeaders(),
      body: formData,
    });

    if (!response.ok) {
      let errorMessage = `Upload failed: ${response.statusText}`;
      try {
        const errorData = await response.json();
        errorMessage = errorData.detail || errorMessage;
      } catch {
        // If response isn't JSON, use the statusText
      }
      console.error("Upload error:", { status: response.status, message: errorMessage });
      throw new Error(errorMessage);
    }

    return response.json();
  } catch (error) {
    if (error instanceof Error) {
      console.error("Upload failed:", error.message);
      throw error;
    }
    console.error("Upload failed with unknown error:", error);
    throw new Error("An unexpected error occurred during upload");
  }
}

// Ask question about uploaded document
export interface AskResponse {
  status: string;
  question: string;
  answer: string;
  used_clauses: string[];
  raw_chunks: Array<{
    clause_number: number;
    chunk_text: string;
    metadata: Record<string, unknown>;
    distance: number | null;
  }>;
}

export async function askQuestion(question: string, docId?: string, top_k = 3): Promise<AskResponse> {
  const response = await fetch(API_ENDPOINTS.ask, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...authHeaders(),
    },
    body: JSON.stringify({ question, doc_id: docId, top_k }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.detail || `Request failed: ${response.statusText}`);
  }

  return response.json();
}

// Auth
export interface AuthUser {
  id: number;
  email: string;
  name: string | null;
  picture: string | null;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: AuthUser;
}

export async function googleAuth(googleToken: string): Promise<AuthResponse> {
  const response = await fetch(API_ENDPOINTS.googleAuth, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ token: googleToken }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.detail || "Authentication failed");
  }

  return response.json();
}

export async function getCurrentUser(): Promise<AuthUser> {
  const response = await fetch(API_ENDPOINTS.me, {
    headers: authHeaders(),
  });

  if (!response.ok) {
    throw new Error("Not authenticated");
  }

  return response.json();
}

// User Data
export interface DocumentData {
  id: number;
  filename: string;
  doc_id: string;
  summary: string;
  details: Record<string, unknown>;
  chunks_created: number;
  created_at: string;
}

export interface ChatMessage {
  id: number;
  content: string;
  is_user: boolean;
  used_clauses: string[] | null;
  created_at: string;
}

export async function getUserDocuments(): Promise<DocumentData[]> {
  const response = await fetch(API_ENDPOINTS.documents, {
    headers: authHeaders(),
  });

  if (!response.ok) {
    throw new Error("Failed to fetch documents");
  }

  return response.json();
}

export async function saveDocument(data: {
  filename: string;
  doc_id: string;
  summary: string;
  details: Record<string, unknown>;
  chunks_created: number;
}): Promise<DocumentData> {
  const response = await fetch(API_ENDPOINTS.documents, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...authHeaders(),
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error("Failed to save document");
  }

  return response.json();
}

export async function getChatMessages(documentId: number): Promise<ChatMessage[]> {
  const response = await fetch(`${API_ENDPOINTS.chats}/${documentId}/messages`, {
    headers: authHeaders(),
  });

  if (!response.ok) {
    throw new Error("Failed to fetch messages");
  }

  return response.json();
}

export async function saveChatMessage(data: {
  document_id: number;
  content: string;
  is_user: boolean;
  used_clauses?: string[];
}): Promise<ChatMessage> {
  const response = await fetch(`${API_ENDPOINTS.chats}/message`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...authHeaders(),
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error("Failed to save message");
  }

  return response.json();
}

export interface UserHistory {
  documents: Array<{
    id: number;
    filename: string;
    summary: string;
    created_at: string;
  }>;
  recent_chats: Array<{
    id: number;
    document_id: number;
    document_filename: string;
    message_count: number;
    updated_at: string;
  }>;
}

export async function getUserHistory(): Promise<UserHistory> {
  const response = await fetch(API_ENDPOINTS.history, {
    headers: authHeaders(),
  });

  if (!response.ok) {
    throw new Error("Failed to fetch history");
  }

  return response.json();
}
