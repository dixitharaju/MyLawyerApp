import OpenAI from "openai";

// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY_ENV_VAR || ""
});

export async function generateLegalResponse(question: string, context?: string, conversationHistory?: string[]): Promise<string> {
  try {
    const systemPrompt = `You are a helpful AI legal assistant for Indian law.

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

${context ? `Relevant documents from the database:\n${context}` : ''}`;

    // Build messages with optional brief conversation history (last 3 turns)
    const historyMessages = (conversationHistory || []).slice(-3).map((h) => ({ role: "user" as const, content: h }));

    // Simple retry wrapper
    async function callWithRetry(retries = 2): Promise<string> {
      let delay = 400;
      for (let attempt = 0; attempt <= retries; attempt++) {
        try {
          const response = await openai.chat.completions.create({
            model: "gpt-4o",
            messages: [
              { role: "system", content: systemPrompt },
              ...historyMessages,
              { role: "user", content: question }
            ],
            max_tokens: 5500,
            temperature: 0.3,
            top_p: 0.9
          });
          return response.choices[0].message.content || "";
        } catch (err) {
          console.error(`OpenAI attempt ${attempt + 1} failed:`, err);
          if (attempt === retries) throw err;
          await new Promise((res) => setTimeout(res, delay));
          delay *= 2;
        }
      }
      return "";
    }

    const content = await callWithRetry();
    if (content && content.trim().length > 0) {
      console.log("OpenAI response successful");
      return content;
    }
    console.log("OpenAI returned empty response");
    return "I'm sorry, I couldn't generate a response. Please try again.";
  } catch (error) {
    console.error("OpenAI API error:", error);
    throw new Error("Failed to generate legal response. Please try again later.");
  }
}

export async function categorizeComplaint(description: string): Promise<{
  category: string;
  priority: string;
  suggestedActions: string[];
}> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: `You are a legal classification AI. Analyze the complaint and categorize it. Respond with JSON in this format:
{
  "category": "one of: Labor Law, Consumer Rights, Family Law, Criminal Law, Property Law, Other",
  "priority": "one of: low, medium, high",
  "suggestedActions": ["action1", "action2", "action3"]
}`
        },
        {
          role: "user",
          content: `Complaint: ${description}`
        }
      ],
      response_format: { type: "json_object" },
    });

    const result = JSON.parse(response.choices[0].message.content || '{}');
    
    return {
      category: result.category || "Other",
      priority: result.priority || "medium",
      suggestedActions: result.suggestedActions || [],
    };
  } catch (error) {
    console.error("OpenAI categorization error:", error);
    return {
      category: "Other",
      priority: "medium",
      suggestedActions: ["Contact legal support", "Gather relevant documents", "Consult with a lawyer"],
    };
  }
}

export async function generateConversationTitle(messages: string[]): Promise<string> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "Generate a brief, descriptive title (max 6 words) for this legal conversation based on the messages."
        },
        {
          role: "user",
          content: `Messages: ${messages.join(" | ")}`
        }
      ],
      max_tokens: 20,
    });

    return response.choices[0].message.content || "Legal Consultation";
  } catch (error) {
    console.error("OpenAI title generation error:", error);
    return "Legal Consultation";
  }
}
