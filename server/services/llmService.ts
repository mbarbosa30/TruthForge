import OpenAI from "openai";
import Anthropic from '@anthropic-ai/sdk';
import { GoogleGenAI } from "@google/genai";

/*
Using GPT-5, OpenAI's latest model released August 7, 2025
*/

// OpenAI Configuration
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY_ENV_VAR || ""
});

// Anthropic Configuration
/*
Using Claude Opus 4.1, Anthropic's most capable model released August 5, 2025
*/
const DEFAULT_MODEL_STR = "claude-opus-4-1-20250805";
const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_API_KEY_ENV_VAR || "",
});

// Gemini Configuration
const gemini = new GoogleGenAI({ 
  apiKey: process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY_ENV_VAR || "" 
});

// xAI/Grok Configuration
const grok = new OpenAI({ 
  baseURL: "https://api.x.ai/v1", 
  apiKey: process.env.XAI_API_KEY || process.env.XAI_API_KEY_ENV_VAR || ""
});

// Perplexity Configuration
async function perplexityRequest(prompt: string, systemPrompt: string): Promise<any> {
  // Try current Perplexity models (2025 updated models)
  const models = ["sonar", "sonar-pro"];
  
  for (const model of models) {
    try {
      const response = await fetch('https://api.perplexity.ai/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${process.env.PERPLEXITY_API_KEY || process.env.PERPLEXITY_API_KEY_ENV_VAR || ""}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: model,
          messages: [
            {
              role: "system",
              content: systemPrompt
            },
            {
              role: "user",
              content: prompt
            }
          ],
          max_tokens: 800,
          temperature: 0.2,
          top_p: 0.9,
          stream: false
          // Removed presence_penalty and frequency_penalty - not supported by Perplexity
        })
      });

      if (!response.ok) {
        const errorBody = await response.text();
        console.error(`Perplexity API error with model ${model}:`, {
          status: response.status,
          statusText: response.statusText,
          body: errorBody
        });
        
        // If this is the last model to try, throw the error
        if (model === models[models.length - 1]) {
          throw new Error(`Perplexity API error: ${response.status} - ${errorBody}`);
        }
        // Otherwise, continue to the next model
        continue;
      }

      return await response.json();
    } catch (error) {
      console.error(`Perplexity request failed with model ${model}:`, error);
      // If this is the last model to try, re-throw the error
      if (model === models[models.length - 1]) {
        throw error;
      }
      // Otherwise, continue to the next model
    }
  }
}

const SYSTEM_PROMPT = "Analyze this Yes/No question strictly from first principles and verifiable facts. Ignore media narratives, opinions, or cultural biases. Base your response on fundamental logic, empirical evidence, and core scientific/historical axioms. Provide detailed reasoning with specific examples and evidence. Return ONLY this JSON object, ASCII only: {\"answer\":\"yes|no\",\"confidence\":\"high|medium|low\",\"reasoning\":\"Write 150-250 words of detailed analysis explaining your position with specific facts, evidence, and logical reasoning. Include concrete examples where applicable.\"}";

export interface LLMAnalysis {
  llmName: string;
  response: 'yes' | 'no';
  reasoning: string;
  confidence: 'high' | 'medium' | 'low';
  rawResponse: string;
  processingTime: number;
}

export class LLMService {
  async analyzeQuestion(questionText: string): Promise<LLMAnalysis[]> {
    const startTime = Date.now();
    
    const promises = [
      this.analyzeChatGPT(questionText),
      this.analyzeClaude(questionText),
      this.analyzeGemini(questionText),
      this.analyzePerplexity(questionText),
      this.analyzeGrok(questionText),
    ];

    const results = await Promise.allSettled(promises);
    const analyses: LLMAnalysis[] = [];

    results.forEach((result, index) => {
      if (result.status === 'fulfilled') {
        analyses.push(result.value);
      } else {
        const llmNames = ['chatgpt', 'claude', 'gemini', 'perplexity', 'grok'];
        console.error(`LLM ${llmNames[index]} analysis failed:`, result.reason);
        // Don't add a fallback response - exclude failed LLMs from analysis
        // This prevents skewing consensus with artificial 'no' responses
      }
    });

    return analyses;
  }

  private async analyzeChatGPT(questionText: string): Promise<LLMAnalysis> {
    const startTime = Date.now();
    
    try {
      console.log(`[ChatGPT] Starting request to ChatGPT...`);
      
      // Try gpt-4o-mini first (more reliable model)
      const response = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: questionText }
        ],
        max_tokens: 800,
        temperature: 0.1,
      });

      console.log(`[ChatGPT] Response object:`, JSON.stringify(response, null, 2));
      const content = response.choices[0]?.message?.content || "";
      console.log(`[ChatGPT] Raw response length: ${content.length}`);
      console.log(`[ChatGPT] Raw response:`, content);
      
      if (!content) {
        console.error(`[ChatGPT] Empty response received!`);
        throw new Error("Empty response from ChatGPT API");
      }
      
      const parsed = this.parseResponseJSON(content);
      console.log(`[ChatGPT] Parsed result:`, { response: parsed.response, confidence: parsed.confidence, reasoningLength: parsed.reasoning.length });

      return {
        llmName: 'chatgpt',
        response: parsed.response,
        reasoning: parsed.reasoning,
        confidence: parsed.confidence,
        rawResponse: content,
        processingTime: Date.now() - startTime,
      };
    } catch (error: any) {
      console.error(`[ChatGPT] Failed to analyze question:`, error.message);
      console.error(`[ChatGPT] Full error object:`, error);
      throw error; // Re-throw so the error is handled properly
    }
  }

  private async analyzeClaude(questionText: string): Promise<LLMAnalysis> {
    const startTime = Date.now();
    
    const response = await anthropic.messages.create({
      max_tokens: 800,
      messages: [{ role: 'user', content: `${SYSTEM_PROMPT}\n\n${questionText}` }],
      model: DEFAULT_MODEL_STR,
    });

    const content = response.content[0].type === 'text' ? response.content[0].text : "";
    const parsed = this.parseResponseJSON(content);

    return {
      llmName: 'claude',
      response: parsed.response,
      reasoning: parsed.reasoning,
      confidence: parsed.confidence,
      rawResponse: content,
      processingTime: Date.now() - startTime,
    };
  }

  private async analyzeGemini(questionText: string): Promise<LLMAnalysis> {
    const startTime = Date.now();
    
    try {
      // Use the correct Gemini API structure
      const response = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-pro:generateContent?key=' + (process.env.GEMINI_API_KEY || ''), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [{
            parts: [{ text: `${SYSTEM_PROMPT}\n\n${questionText}` }]
          }],
          generationConfig: {
            maxOutputTokens: 800,
            temperature: 0.2,
          },
        }),
      });

      const data = await response.json();
      const content = data.candidates?.[0]?.content?.parts?.[0]?.text || "";
      const parsed = this.parseResponseJSON(content);

      return {
        llmName: 'gemini',
        response: parsed.response,
        reasoning: parsed.reasoning,
        confidence: parsed.confidence,
        rawResponse: content,
        processingTime: Date.now() - startTime,
      };
    } catch (error: any) {
      console.error(`[Gemini] Failed to analyze question:`, error.message);
      throw error; // Re-throw so the error is handled properly
    }
  }

  private async analyzePerplexity(questionText: string): Promise<LLMAnalysis> {
    const startTime = Date.now();
    
    const response = await perplexityRequest(questionText, SYSTEM_PROMPT);
    const content = response.choices[0]?.message?.content || "";
    const parsed = this.parseResponseJSON(content);

    return {
      llmName: 'perplexity',
      response: parsed.response,
      reasoning: parsed.reasoning,
      confidence: parsed.confidence,
      rawResponse: content,
      processingTime: Date.now() - startTime,
    };
  }

  private async analyzeGrok(questionText: string): Promise<LLMAnalysis> {
    const startTime = Date.now();
    
    const response = await grok.chat.completions.create({
      model: "grok-4-fast-reasoning",
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: questionText }
      ],
      max_tokens: 800,
    });

    const content = response.choices[0].message.content || "";
    const parsed = this.parseResponseJSON(content);

    return {
      llmName: 'grok',
      response: parsed.response,
      reasoning: parsed.reasoning,
      confidence: parsed.confidence,
      rawResponse: content,
      processingTime: Date.now() - startTime,
    };
  }

  private sanitizeText(text: string): string {
    if (!text) return '';
    
    return text
      // Normalize Unicode
      .normalize('NFC')
      // Remove code blocks only (preserve inline formatting)
      .replace(/```[\s\S]*?```/g, '')
      // Remove only numeric citations (preserve parenthetical content)
      .replace(/\[\d+\]/g, '')
      // Remove non-printable control characters only
      .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '')
      // Collapse multiple whitespace to single space
      .replace(/\s+/g, ' ')
      .trim();
  }

  private parseResponseJSON(content: string): {
    response: 'yes' | 'no';
    reasoning: string;
    confidence: 'high' | 'medium' | 'low';
  } {
    let response: 'yes' | 'no' = 'no';
    let reasoning = '';
    let confidence: 'high' | 'medium' | 'low' = 'medium';

    try {
      // First try to find complete JSON object
      const jsonMatch = content.match(/\{[\s\S]*?\}/);
      if (jsonMatch) {
        // Clean up the JSON - remove markdown code blocks and normalize quotes
        let jsonStr = jsonMatch[0]
          .replace(/```json/g, '')
          .replace(/```/g, '')
          .replace(/"/g, '"')
          .replace(/"/g, '"')
          .trim();
        
        const parsed = JSON.parse(jsonStr);
        
        response = (parsed.answer === 'yes' || parsed.answer === 'no') ? parsed.answer : 'no';
        reasoning = this.sanitizeText(parsed.reasoning) || this.sanitizeText(content) || 'Detailed analysis provided based on available evidence and logical reasoning.';
        confidence = (parsed.confidence === 'high' || parsed.confidence === 'medium' || parsed.confidence === 'low') ? parsed.confidence : 'medium';
        
        // Validate reasoning length
        if (reasoning && reasoning.length > 50) {
          return { response, reasoning, confidence };
        }
      }
    } catch (e) {
      // Fall back to pattern matching
    }

    // Parse Yes/No with robust patterns
    const yesNoMatch = content.match(/\[?\s*(Yes|No)\s*\]?[.!:\-\u2014]?/i);
    if (yesNoMatch) {
      response = yesNoMatch[1].toLowerCase() as 'yes' | 'no';
    }

    // Parse confidence with robust patterns  
    const confidenceMatch = content.match(/(?:Confidence:?\s*)?\[?\s*(High|Medium|Low)\s*\]?/i);
    if (confidenceMatch) {
      confidence = confidenceMatch[1].toLowerCase() as 'high' | 'medium' | 'low';
    }

    // Extract reasoning more robustly
    let reasoningText = content
      .replace(/\[?\s*(Yes|No)\s*\]?[.!:\-\u2014]?/gi, '')
      .replace(/(?:Confidence:?\s*)?\[?\s*(High|Medium|Low)\s*\]?/gi, '')
      .replace(/Self-assess confidence:?/gi, '')
      .replace(/\{[^}]*\}/g, '')
      .trim();

    // Split into words and limit to reasonable length
    const words = reasoningText.split(/\s+/).filter(word => word.length > 0);
    if (words.length > 200) {
      reasoning = words.slice(0, 200).join(' ') + '...';
    } else {
      reasoning = words.join(' ');
    }

    // Improved fallback - try to extract any meaningful content first
    if (!reasoning || reasoning.length < 50) {
      // Try to extract sentences from the original content
      const sentences = content
        .replace(/\{[\s\S]*?\}/g, '') // Remove JSON blocks
        .split(/[.!?]+/)
        .map(s => s.trim())
        .filter(s => s.length > 30);
      
      if (sentences.length > 0) {
        // Take the first few sentences to build reasoning
        reasoning = sentences.slice(0, 3).join('. ').substring(0, 250);
        if (reasoning.length < 250 && sentences.length > 3) {
          reasoning += '...';
        }
      } else {
        reasoning = 'Detailed analysis provided based on available evidence and logical reasoning.';
      }
    }

    return { response, reasoning, confidence };
  }
}

export const llmService = new LLMService();
