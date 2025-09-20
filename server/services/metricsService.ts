import { LLMAnalysis } from "./llmService";
import { QuestionMetrics } from "@shared/schema";

export interface CalculatedMetrics {
  consensusPercent: number;
  confidencePercent: number;
  biasAwarenessPercent: number;
  reliabilityPercent: number;
  clarityPercent: number;
}

export class MetricsService {
  calculateMetrics(analyses: LLMAnalysis[]): CalculatedMetrics {
    const consensus = this.calculateConsensus(analyses);
    const confidence = this.calculateConfidence(analyses);
    const biasAwareness = this.calculateBiasAwareness(analyses);
    const reliability = this.calculateReliability(analyses);
    const clarity = this.calculateClarity(analyses);

    return {
      consensusPercent: Math.round(consensus * 100) / 100,
      confidencePercent: Math.round(confidence * 100) / 100,
      biasAwarenessPercent: Math.round(biasAwareness * 100) / 100,
      reliabilityPercent: Math.round(reliability * 100) / 100,
      clarityPercent: Math.round(clarity * 100) / 100,
    };
  }

  private calculateConsensus(analyses: LLMAnalysis[]): number {
    if (analyses.length === 0) return 0;

    // Count Yes and No responses
    const yesCount = analyses.filter(a => a.response === 'yes').length;
    const noCount = analyses.filter(a => a.response === 'no').length;
    const total = analyses.length;

    // Basic consensus is the percentage of the majority
    const majorityCount = Math.max(yesCount, noCount);
    let consensus = (majorityCount / total) * 100;

    // Check for reasoning overlap (groupthink penalty)
    const reasoningOverlap = this.calculateReasoningOverlap(analyses);
    if (reasoningOverlap > 0.5) {
      consensus -= 10; // Penalize groupthink
    }

    // Bonus for independent factual reasoning
    const factualReasoningBonus = this.calculateFactualReasoningBonus(analyses);
    consensus += factualReasoningBonus;

    return Math.max(0, Math.min(100, consensus));
  }

  private calculateConfidence(analyses: LLMAnalysis[]): number {
    if (analyses.length === 0) return 0;

    // Map confidence levels to scores
    const confidenceScores = analyses.map(a => {
      switch (a.confidence) {
        case 'high': return 100;
        case 'medium': return 50;
        case 'low': return 0;
        default: return 50;
      }
    });

    const avgConfidence = confidenceScores.reduce((sum: number, score: number) => sum + score, 0) / analyses.length;

    // Adjust for verifiable axioms vs unsubstantiated claims
    const axiomBonus = this.calculateAxiomBonus(analyses);
    const unsubstantiatedPenalty = this.calculateUnsubstantiatedPenalty(analyses);

    let finalConfidence = avgConfidence + axiomBonus - unsubstantiatedPenalty;
    return Math.max(0, Math.min(100, finalConfidence));
  }

  private calculateBiasAwareness(analyses: LLMAnalysis[]): number {
    if (analyses.length === 0) return 0;

    let totalScore = 0;
    const biasWords = ['should', 'believe', 'think', 'feel', 'opinion', 'obviously', 'clearly', 'certainly'];
    const mediaWords = ['reports suggest', 'experts say', 'according to', 'allegedly', 'claims'];

    for (const analysis of analyses) {
      let score = 100;
      const reasoning = analysis.reasoning.toLowerCase();

      // Deduct for opinion language
      for (const word of biasWords) {
        if (reasoning.includes(word)) {
          score -= 15;
        }
      }

      // Deduct for media-like phrases
      for (const phrase of mediaWords) {
        if (reasoning.includes(phrase)) {
          score -= 10;
        }
      }

      // Bonus for first-principles language
      const principlesWords = ['evidence', 'data', 'empirical', 'proven', 'measured', 'observed', 'tested'];
      for (const word of principlesWords) {
        if (reasoning.includes(word)) {
          score += 5;
        }
      }

      totalScore += Math.max(0, Math.min(100, score));
    }

    return totalScore / analyses.length;
  }

  private calculateReliability(analyses: LLMAnalysis[]): number {
    if (analyses.length === 0) return 0;

    let totalScore = 0;

    for (const analysis of analyses) {
      let score = 100;
      const reasoning = analysis.reasoning.toLowerCase();

      // Check for empirical citations
      const empiricalWords = ['study', 'research', 'experiment', 'data', 'measurement', 'observation'];
      const hasEmpiricalCitation = empiricalWords.some(word => reasoning.includes(word));

      if (!hasEmpiricalCitation) {
        score -= 20;
      }

      // Check for contradictions with other analyses
      const contradicts = this.hasContradictions(analysis, analyses.filter(a => a.llmName !== analysis.llmName));
      if (contradicts) {
        score -= 20;
      }

      totalScore += Math.max(0, Math.min(100, score));
    }

    return totalScore / analyses.length;
  }

  private calculateClarity(analyses: LLMAnalysis[]): number {
    if (analyses.length === 0) return 0;

    let totalScore = 0;

    for (const analysis of analyses) {
      let score = 100;
      const reasoning = analysis.reasoning;

      // Check sentence length (penalize if over 20 words)
      const wordCount = reasoning.split(' ').length;
      if (wordCount > 20) {
        score -= Math.min(30, (wordCount - 20) * 2);
      }

      // Basic readability check (penalize complex sentences)
      const complexityPenalty = this.calculateComplexityPenalty(reasoning);
      score -= complexityPenalty;

      // Check for logical flow
      const logicalFlowBonus = this.calculateLogicalFlowBonus(reasoning);
      score += logicalFlowBonus;

      totalScore += Math.max(0, Math.min(100, score));
    }

    return totalScore / analyses.length;
  }

  private calculateReasoningOverlap(analyses: LLMAnalysis[]): number {
    if (analyses.length < 2) return 0;

    let totalSimilarity = 0;
    let comparisons = 0;

    for (let i = 0; i < analyses.length; i++) {
      for (let j = i + 1; j < analyses.length; j++) {
        const similarity = this.calculateTextSimilarity(analyses[i].reasoning, analyses[j].reasoning);
        totalSimilarity += similarity;
        comparisons++;
      }
    }

    return comparisons > 0 ? totalSimilarity / comparisons : 0;
  }

  private calculateTextSimilarity(text1: string, text2: string): number {
    const words1 = text1.toLowerCase().split(' ').filter(w => w.length > 3);
    const words2 = text2.toLowerCase().split(' ').filter(w => w.length > 3);

    if (words1.length === 0 || words2.length === 0) return 0;

    const intersection = words1.filter(word => words2.includes(word));
    const union = Array.from(new Set([...words1, ...words2]));

    return intersection.length / union.length;
  }

  private calculateFactualReasoningBonus(analyses: LLMAnalysis[]): number {
    const factualWords = ['law', 'principle', 'physics', 'chemistry', 'mathematics', 'evidence', 'proof'];
    let bonus = 0;

    for (const analysis of analyses) {
      const reasoning = analysis.reasoning.toLowerCase();
      if (factualWords.some(word => reasoning.includes(word))) {
        bonus += 2;
      }
    }

    return Math.min(10, bonus);
  }

  private calculateAxiomBonus(analyses: LLMAnalysis[]): number {
    const axiomWords = ['physics', 'mathematics', 'law of', 'principle of', 'proven', 'established'];
    let bonus = 0;

    for (const analysis of analyses) {
      const reasoning = analysis.reasoning.toLowerCase();
      if (axiomWords.some(word => reasoning.includes(word))) {
        bonus += 2;
      }
    }

    return Math.min(10, bonus);
  }

  private calculateUnsubstantiatedPenalty(analyses: LLMAnalysis[]): number {
    const unsubstantiatedWords = ['might', 'could', 'possibly', 'perhaps', 'allegedly', 'rumored'];
    let penalty = 0;

    for (const analysis of analyses) {
      const reasoning = analysis.reasoning.toLowerCase();
      for (const word of unsubstantiatedWords) {
        if (reasoning.includes(word)) {
          penalty += 2;
        }
      }
    }

    return Math.min(10, penalty);
  }

  private hasContradictions(analysis: LLMAnalysis, others: LLMAnalysis[]): boolean {
    // Simple contradiction check - if this analysis says opposite of majority
    const yesCount = others.filter(a => a.response === 'yes').length;
    const noCount = others.filter(a => a.response === 'no').length;

    if (yesCount > noCount && analysis.response === 'no') return true;
    if (noCount > yesCount && analysis.response === 'yes') return true;

    return false;
  }

  private calculateComplexityPenalty(text: string): number {
    // Count complex words (more than 2 syllables approximation)
    const words = text.split(' ');
    let complexWords = 0;

    for (const word of words) {
      if (word.length > 8) complexWords++;
    }

    return Math.min(20, complexWords * 3);
  }

  private calculateLogicalFlowBonus(text: string): number {
    // Simple check for logical connectors
    const logicalWords = ['because', 'therefore', 'thus', 'since', 'due to', 'results in'];
    let bonus = 0;

    const lowerText = text.toLowerCase();
    for (const word of logicalWords) {
      if (lowerText.includes(word)) {
        bonus += 2;
        break; // Only count once per text
      }
    }

    return Math.min(5, bonus);
  }
}

export const metricsService = new MetricsService();
