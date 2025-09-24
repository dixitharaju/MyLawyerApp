import { QdrantClient } from "@qdrant/js-client-rest";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { generateLegalResponse } from "./openai";

// -------------------------------
// 1. Connect to Qdrant Cloud
// -------------------------------
const qdrantUrl = process.env.QDRANT_URL || "https://ab30581e-64fe-4bb1-b0b2-42b96413ffac.eu-central-1-0.aws.cloud.qdrant.io";
const qdrantApiKey = process.env.QDRANT_API_KEY || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJhY2Nlc3MiOiJtIn0.P6JKrEix7m_CWXhg-yOUHHIz11Y-83qM4kzfPl1DaFg";
const qdrant = new QdrantClient({
  url: qdrantUrl,
  apiKey: qdrantApiKey
});

// -------------------------------
// 2. Setup Gemini
// -------------------------------
const googleApiKey = process.env.GOOGLE_API_KEY || "AIzaSyC_PSB2UoEVXPNpHT2MMUSrOhThj5J_jhA";
const genai = new GoogleGenerativeAI(googleApiKey);
const gemini = genai.getGenerativeModel({ model: "gemini-2.5-flash" });

// -------------------------------
// 3. Simple embedding function (since sentence-transformers is Python)
// -------------------------------
function createEmbedding(text: string): number[] {
  // Simple hash-based embedding for demonstration
  // In production, you'd want to use a proper embedding service or API
  const words = text.toLowerCase().split(/\s+/);
  const embedding = new Array(384).fill(0);
  
  words.forEach((word, index) => {
    const hash = word.split('').reduce((a, b) => {
      a = ((a << 5) - a) + b.charCodeAt(0);
      return a & a;
    }, 0);
    embedding[index % 384] += hash / 1000000;
  });
  
  return embedding;
}

function truncateText(text: string, maxLength = 2000): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength) + "\n...";
}

function generateRuleBasedResponse(userQuery: string): string | null {
  // Simple fallback when AI services are down
  const q = userQuery.toLowerCase();
  
  if (q.includes("homicide") || q.includes("murder") || q.includes("death")) {
    return `Based on your question about "${userQuery}", here are the key legal points:

**Criminal Law (IPC):**
- Section 299: Culpable homicide definition
- Section 300: Murder definition  
- Section 302: Punishment for murder (death or life imprisonment)
- Section 304: Punishment for culpable homicide not amounting to murder

**Practical Steps:**
- Report immediately to police (file FIR)
- Preserve all evidence
- Seek medical attention if injured
- Contact a criminal lawyer immediately

**Important:** This is general information only. Consult a qualified lawyer for specific legal advice.`;
  }
  
  if (q.includes("contract") || q.includes("agreement")) {
    return `Based on your question about "${userQuery}", here are the key legal points:

**Contract Law (Indian Contract Act, 1872):**
- Section 2: Definitions of offer, acceptance, consideration
- Section 10: What agreements are contracts
- Section 56: Impossibility of performance (frustration)

**Practical Steps:**
- Review all contract terms carefully
- Document all communications
- Send legal notice if breach occurs
- File civil suit in appropriate court if needed

**Important:** This is general information only. Consult a qualified lawyer for specific legal advice.`;
  }
  
  return `Based on your question about "${userQuery}", here are general legal steps:

**General Legal Guidance:**
- Document all facts and evidence
- Identify if it's a criminal or civil matter
- For criminal matters: file FIR with police
- For civil matters: send legal notice, consider mediation
- Consult a qualified lawyer for specific advice
- Keep records of all communications and documents

**Important:** This is general information only. Consult a qualified lawyer for specific legal advice.`;
}



// -------------------------------
// 4. Query Function
// -------------------------------
export async function queryLegalBot(userQuery: string): Promise<string> {
  try {
    // Convert query to vector and search in Qdrant if configured
    let context = "";
    try {
      const queryVector = createEmbedding(userQuery);
      const searchResult = await qdrant.search("legal_docs", {
        vector: queryVector,
        limit: 3,
        with_payload: true
      });
      context = truncateText(searchResult.map((hit: any) => hit.payload?.text || "").join("\n"));
    } catch (qErr) {
      console.error("Qdrant search failed:", qErr);
    }

    // Create adaptive prompt
    const prompt = `
You are a helpful Indian legal assistant chatbot.

User asked: "${userQuery}"

Relevant documents from the database:
${context}

Answer guidelines:
- If the query is about crimes (e.g., accident, theft, harassment), include:
  • Practical steps to take
  • FIR filing process (if applicable)
  • Related IPC sections or rights
- If the query is civil / general (contracts, property, rights, etc.):
  • Provide practical steps
  • Relevant Indian laws / acts
  • Avoid FIR unless it's a criminal matter
- Always give the answer clearly in steps.
- Use simple, easy-to-understand language.
`;

    // Generate response
    try {
      const result = await gemini.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      if (text && text.trim().length > 0) {
        console.log("Gemini response successful");
        return text.trim();
      }
    } catch (gErr) {
      console.error("Gemini generation failed:", gErr);
      console.error("Gemini error details:", JSON.stringify(gErr, null, 2));
    }

    // Fallback to OpenAI if Gemini failed or not configured
    try {
      const fallback = await generateLegalResponse(userQuery, context);
      return fallback;
    } catch (fallbackErr) {
      console.error("OpenAI fallback failed:", fallbackErr);
      const ruleBased = generateRuleBasedResponse(userQuery);
      if (ruleBased) return ruleBased;
      return `I'm currently experiencing technical difficulties with the AI services. However, I can provide general guidance for your question: "${userQuery}"\n\nFor legal matters, please:\n- Document all facts and evidence\n- Consult with a qualified lawyer\n- File necessary complaints with appropriate authorities\n- Keep records of all communications\n\nThis is general information only and not legal advice.`;
    }
  } catch (error) {
    console.error("Legal bot error:", error);
    return "I apologize, but I'm having trouble accessing the legal database right now. Please try again in a moment, or consider consulting with a qualified lawyer for immediate assistance.";
  }
}

// -------------------------------
// 5. Enhanced chat function that integrates with existing system
// -------------------------------
export async function generateEnhancedLegalResponse(userQuery: string, conversationHistory?: string[]): Promise<string> {
  try {
    // Search in Qdrant if configured
    let context = "";
    try {
      const queryVector = createEmbedding(userQuery);
      const searchResult = await qdrant.search("legal_docs", {
        vector: queryVector,
        limit: 3,
        with_payload: true
      });
      context = truncateText(searchResult.map((hit: any) => hit.payload?.text || "").join("\n"));
    } catch (qErr) {
      console.error("Qdrant search failed:", qErr);
    }

    // Create enhanced prompt with conversation history
    const historyContext = conversationHistory && conversationHistory.length > 0 
      ? `\nPrevious conversation context:\n${conversationHistory.slice(-3).join("\n")}`
      : "";

    const prompt = `
You are a helpful Indian legal assistant chatbot with access to a legal database.

User's current question: "${userQuery}"
${historyContext}

Relevant documents from the database:
${context}

Answer guidelines:
- If the query is about crimes (e.g., accident, theft, harassment), include:
  • Practical steps to take
  • FIR filing process (if applicable)
  • Related IPC sections or rights
- If the query is civil / general (contracts, property, rights, etc.):
  • Provide practical steps
  • Relevant Indian laws / acts
  • Avoid FIR unless it's a criminal matter
- Always give the answer clearly in steps.
- Use simple, easy-to-understand language.
`;

    try {
      const result = await gemini.generateContent(prompt);
      const response = await result.response;
      const text = response.text().trim();
      if (text && text.length > 0) {
        console.log("Enhanced Gemini response successful");
        return text;
      }
    } catch (gErr) {
      console.error("Enhanced Gemini generation failed:", gErr);
      console.error("Enhanced Gemini error details:", JSON.stringify(gErr, null, 2));
    }

    // Fallback to OpenAI if Gemini failed or not configured
    try {
      const fallback = await generateLegalResponse(userQuery, context, conversationHistory);
      return fallback.trim();
    } catch (fallbackErr) {
      console.error("Enhanced OpenAI fallback failed:", fallbackErr);
      const ruleBased = generateRuleBasedResponse(userQuery);
      if (ruleBased) return ruleBased;
      return `I'm currently experiencing technical difficulties with the AI services. However, I can provide general guidance for your question: "${userQuery}"\n\nFor legal matters, please:\n- Document all facts and evidence\n- Consult with a qualified lawyer\n- File necessary complaints with appropriate authorities\n- Keep records of all communications\n\nThis is general information only and not legal advice.`;
    }
  } catch (error) {
    console.error("Enhanced legal response error:", error);
    return "I apologize, but I'm having trouble accessing the legal database right now. Please try again in a moment, or consider consulting with a qualified lawyer for immediate assistance.";
  }
}
