import OpenAI from "openai";

// OpenAI Configuration for embeddings
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY_ENV_VAR || ""
});

export class EmbeddingService {
  private static instance: EmbeddingService;
  private cache = new Map<string, number[]>();

  static getInstance(): EmbeddingService {
    if (!EmbeddingService.instance) {
      EmbeddingService.instance = new EmbeddingService();
    }
    return EmbeddingService.instance;
  }

  /**
   * Generate embedding vector for a given text using OpenAI's embedding model
   */
  async generateEmbedding(text: string): Promise<number[]> {
    // Check cache first
    if (this.cache.has(text)) {
      return this.cache.get(text)!;
    }

    try {
      const response = await openai.embeddings.create({
        model: "text-embedding-3-small",
        input: text.trim(),
        encoding_format: "float"
      });

      const embedding = response.data[0].embedding;
      
      // Cache the result
      this.cache.set(text, embedding);
      
      return embedding;
    } catch (error) {
      console.error("Failed to generate embedding:", error);
      // Return a zero vector as fallback
      return new Array(1536).fill(0);
    }
  }

  /**
   * Calculate cosine similarity between two embedding vectors
   */
  calculateCosineSimilarity(vectorA: number[], vectorB: number[]): number {
    if (vectorA.length !== vectorB.length) {
      return 0;
    }

    let dotProduct = 0;
    let magnitudeA = 0;
    let magnitudeB = 0;

    for (let i = 0; i < vectorA.length; i++) {
      dotProduct += vectorA[i] * vectorB[i];
      magnitudeA += vectorA[i] * vectorA[i];
      magnitudeB += vectorB[i] * vectorB[i];
    }

    magnitudeA = Math.sqrt(magnitudeA);
    magnitudeB = Math.sqrt(magnitudeB);

    if (magnitudeA === 0 || magnitudeB === 0) {
      return 0;
    }

    return dotProduct / (magnitudeA * magnitudeB);
  }

  /**
   * Serialize embedding vector for database storage
   */
  serializeEmbedding(embedding: number[]): string {
    return JSON.stringify(embedding);
  }

  /**
   * Deserialize embedding vector from database
   */
  deserializeEmbedding(embeddingString: string): number[] {
    try {
      return JSON.parse(embeddingString);
    } catch (error) {
      console.error("Failed to parse embedding:", error);
      return new Array(1536).fill(0);
    }
  }

  /**
   * Generate question embedding optimized for similarity clustering
   */
  async generateQuestionEmbedding(questionText: string): Promise<number[]> {
    // Preprocess the question for better embedding quality
    const processedText = this.preprocessQuestionText(questionText);
    return await this.generateEmbedding(processedText);
  }

  /**
   * Preprocess question text for optimal embedding generation
   */
  private preprocessQuestionText(text: string): string {
    // Convert to lowercase and normalize punctuation
    let processed = text.toLowerCase().trim();
    
    // Remove redundant question words that don't add semantic value
    processed = processed.replace(/^(is |are |do |does |will |would |should |could |can |might )/i, '');
    
    // Ensure it ends with a question mark for consistency
    if (!processed.endsWith('?')) {
      processed += '?';
    }
    
    return processed;
  }

  /**
   * Find similar questions using cosine similarity
   */
  async findSimilarQuestions(
    targetEmbedding: number[], 
    candidateEmbeddings: Array<{ id: string; embedding: number[]; text: string }>,
    threshold: number = 0.5,
    limit: number = 10
  ): Promise<Array<{ id: string; similarity: number; text: string }>> {
    const similarities = candidateEmbeddings.map(candidate => ({
      id: candidate.id,
      text: candidate.text,
      similarity: this.calculateCosineSimilarity(targetEmbedding, candidate.embedding)
    }));

    return similarities
      .filter(item => item.similarity >= threshold)
      .sort((a, b) => b.similarity - a.similarity)
      .slice(0, limit);
  }

  /**
   * Create intelligent question clusters using k-means-like approach
   */
  async clusterQuestions(
    questions: Array<{ id: string; text: string; embedding: number[] }>,
    numberOfClusters: number = 5
  ): Promise<Array<{
    centroid: number[];
    questions: Array<{ id: string; text: string; similarity: number }>;
    avgSimilarity: number;
    theme: string;
  }>> {
    if (questions.length < numberOfClusters) {
      numberOfClusters = Math.max(1, questions.length);
    }

    // Initialize centroids randomly
    let centroids = this.initializeCentroids(questions, numberOfClusters);
    let clusters: Array<Array<{ id: string; text: string; embedding: number[] }>> = [];
    
    // Perform clustering iterations
    for (let iteration = 0; iteration < 10; iteration++) {
      clusters = this.assignToClusters(questions, centroids);
      const newCentroids = this.updateCentroids(clusters);
      
      // Check for convergence
      const converged = this.checkConvergence(centroids, newCentroids);
      centroids = newCentroids;
      
      if (converged) break;
    }

    // Calculate cluster metrics and generate themes
    const clustersWithMetrics = await Promise.all(clusters.map(async (cluster, index) => {
      const centroid = centroids[index];
      const questionsWithSimilarity = cluster.map(q => ({
        id: q.id,
        text: q.text,
        similarity: this.calculateCosineSimilarity(q.embedding, centroid)
      })).sort((a, b) => b.similarity - a.similarity);

      const avgSimilarity = questionsWithSimilarity.length > 0
        ? questionsWithSimilarity.reduce((sum, q) => sum + q.similarity, 0) / questionsWithSimilarity.length
        : 0;

      const theme = await this.generateClusterTheme(cluster.map(q => q.text));

      return {
        centroid,
        questions: questionsWithSimilarity,
        avgSimilarity,
        theme
      };
    }));

    return clustersWithMetrics
      .filter(cluster => cluster.questions.length > 0)
      .sort((a, b) => b.avgSimilarity - a.avgSimilarity);
  }

  /**
   * Initialize cluster centroids
   */
  private initializeCentroids(questions: Array<{ embedding: number[] }>, k: number): number[][] {
    const centroids: number[][] = [];
    const dimension = questions[0].embedding.length;
    
    // Use k-means++ initialization for better initial centroids
    const firstIndex = Math.floor(Math.random() * questions.length);
    centroids.push([...questions[firstIndex].embedding]);
    
    for (let i = 1; i < k; i++) {
      const distances = questions.map(q => {
        const minDistance = Math.min(...centroids.map(c => 
          1 - this.calculateCosineSimilarity(q.embedding, c)
        ));
        return minDistance * minDistance;
      });
      
      const totalDistance = distances.reduce((sum, d) => sum + d, 0);
      const randomValue = Math.random() * totalDistance;
      
      let cumulative = 0;
      for (let j = 0; j < questions.length; j++) {
        cumulative += distances[j];
        if (cumulative >= randomValue) {
          centroids.push([...questions[j].embedding]);
          break;
        }
      }
    }
    
    return centroids;
  }

  /**
   * Assign questions to nearest centroids
   */
  private assignToClusters(
    questions: Array<{ id: string; text: string; embedding: number[] }>, 
    centroids: number[][]
  ): Array<Array<{ id: string; text: string; embedding: number[] }>> {
    const clusters: Array<Array<{ id: string; text: string; embedding: number[] }>> = 
      new Array(centroids.length).fill(null).map(() => []);
    
    questions.forEach(question => {
      let bestCluster = 0;
      let bestSimilarity = -1;
      
      centroids.forEach((centroid, index) => {
        const similarity = this.calculateCosineSimilarity(question.embedding, centroid);
        if (similarity > bestSimilarity) {
          bestSimilarity = similarity;
          bestCluster = index;
        }
      });
      
      clusters[bestCluster].push(question);
    });
    
    return clusters;
  }

  /**
   * Update centroids based on cluster assignments
   */
  private updateCentroids(clusters: Array<Array<{ embedding: number[] }>>): number[][] {
    return clusters.map(cluster => {
      if (cluster.length === 0) return new Array(1536).fill(0);
      
      const dimension = cluster[0].embedding.length;
      const centroid = new Array(dimension).fill(0);
      
      cluster.forEach(item => {
        item.embedding.forEach((value, index) => {
          centroid[index] += value;
        });
      });
      
      return centroid.map(value => value / cluster.length);
    });
  }

  /**
   * Check if centroids have converged
   */
  private checkConvergence(oldCentroids: number[][], newCentroids: number[][], threshold: number = 0.01): boolean {
    for (let i = 0; i < oldCentroids.length; i++) {
      const similarity = this.calculateCosineSimilarity(oldCentroids[i], newCentroids[i]);
      if (1 - similarity > threshold) {
        return false;
      }
    }
    return true;
  }

  /**
   * Generate a descriptive theme for a cluster of questions
   */
  private async generateClusterTheme(questionTexts: string[]): Promise<string> {
    if (questionTexts.length === 0) return "Empty Cluster";
    
    // Extract common keywords and themes
    const words = questionTexts
      .join(' ')
      .toLowerCase()
      .split(/\W+/)
      .filter(word => word.length > 3 && !this.isStopWord(word));
    
    const wordCount = words.reduce((acc, word) => {
      acc[word] = (acc[word] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    
    const topWords = Object.entries(wordCount)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 3)
      .map(([word]) => word);
    
    // Create a theme based on top words
    return topWords.length > 0 
      ? topWords.map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' & ')
      : "General Questions";
  }

  /**
   * Check if a word is a stop word
   */
  private isStopWord(word: string): boolean {
    const stopWords = new Set([
      'the', 'is', 'are', 'was', 'were', 'been', 'have', 'has', 'had', 'do', 'does', 'did', 
      'will', 'would', 'could', 'should', 'may', 'might', 'can', 'must', 'shall', 'ought',
      'and', 'but', 'or', 'nor', 'for', 'yet', 'so', 'this', 'that', 'these', 'those',
      'what', 'when', 'where', 'why', 'how', 'who', 'whom', 'whose', 'which'
    ]);
    return stopWords.has(word);
  }

  /**
   * Clear the embedding cache (useful for testing or memory management)
   */
  clearCache(): void {
    this.cache.clear();
  }
}

export const embeddingService = EmbeddingService.getInstance();