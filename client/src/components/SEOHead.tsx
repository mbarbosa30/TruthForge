import { useEffect } from 'react';

interface SEOHeadProps {
  title: string;
  description: string;
  keywords?: string;
  ogImage?: string;
  ogType?: string;
  canonical?: string;
  twitterCard?: 'summary' | 'summary_large_image';
  robots?: string;
  author?: string;
}

const DEFAULT_TITLE = "TruthForge";
const DEFAULT_DESCRIPTION = "Submit yes/no questions and get AI-powered truth-seeking analysis from ChatGPT, Claude, Gemini, Perplexity, and Grok. Discover comprehensive truth metrics with bias detection, confidence scoring, and community insights.";
const DEFAULT_KEYWORDS = "AI debate, truth seeking, fact checking, LLM analysis, ChatGPT, Claude, Gemini, artificial intelligence, bias detection, truth metrics";
const DEFAULT_OG_IMAGE = "/og-image.png"; // Static OG image
const SITE_URL = typeof window !== 'undefined' ? window.location.origin : (import.meta.env.VITE_SITE_URL || 'https://truthforge.replit.app');

export default function SEOHead({
  title,
  description,
  keywords = DEFAULT_KEYWORDS,
  ogImage = DEFAULT_OG_IMAGE,
  ogType = 'website',
  canonical,
  twitterCard = 'summary_large_image',
  robots = 'index, follow',
  author = 'TruthForge'
}: SEOHeadProps) {
  
  const fullTitle = title === DEFAULT_TITLE ? title : `${title} | ${DEFAULT_TITLE}`;
  const cleanUrl = typeof window !== 'undefined' ? 
    `${window.location.origin}${window.location.pathname}` : SITE_URL;
  const canonicalUrl = canonical || cleanUrl;
  const fullOgImage = ogImage.startsWith('http') ? ogImage : `${SITE_URL}${ogImage}`;

  useEffect(() => {
    // Update document title
    document.title = fullTitle;

    // Helper to update meta tags
    const setMeta = (property: string, content: string, isProperty = false) => {
      const selector = isProperty ? `meta[property="${property}"]` : `meta[name="${property}"]`;
      let meta = document.querySelector(selector) as HTMLMetaElement;
      
      if (!meta) {
        meta = document.createElement('meta');
        meta.setAttribute(isProperty ? 'property' : 'name', property);
        document.head.appendChild(meta);
      }
      meta.setAttribute('content', content);
    };

    // Helper to update link tags
    const setLink = (rel: string, href: string) => {
      let link = document.querySelector(`link[rel="${rel}"]`) as HTMLLinkElement;
      if (!link) {
        link = document.createElement('link');
        link.setAttribute('rel', rel);
        document.head.appendChild(link);
      }
      link.setAttribute('href', href);
    };

    // Basic SEO meta tags
    setMeta('description', description);
    setMeta('keywords', keywords);
    setMeta('author', author);
    setMeta('robots', robots);
    setMeta('viewport', 'width=device-width, initial-scale=1');
    
    // Open Graph (Facebook, LinkedIn, etc.)
    setMeta('og:title', fullTitle, true);
    setMeta('og:description', description, true);
    setMeta('og:type', ogType, true);
    setMeta('og:url', canonicalUrl, true);
    setMeta('og:image', fullOgImage, true);
    setMeta('og:image:width', '1200', true);
    setMeta('og:image:height', '630', true);
    setMeta('og:image:alt', `${title} - AI-powered truth analysis`, true);
    setMeta('og:site_name', 'TruthForge', true);
    setMeta('og:locale', 'en_US', true);

    // Twitter Card
    setMeta('twitter:card', twitterCard);
    setMeta('twitter:site', '@TruthForge');
    setMeta('twitter:creator', '@TruthForge');
    setMeta('twitter:title', fullTitle);
    setMeta('twitter:description', description);
    setMeta('twitter:image', fullOgImage);
    setMeta('twitter:image:alt', `${title} - TruthForge`);

    // Mobile & PWA
    setMeta('theme-color', '#2563eb');
    setMeta('apple-mobile-web-app-capable', 'yes');
    setMeta('apple-mobile-web-app-status-bar-style', 'default');
    setMeta('apple-mobile-web-app-title', 'TruthForge');
    setMeta('application-name', 'TruthForge');
    setMeta('msapplication-TileColor', '#2563eb');

    // Additional social platforms
    setMeta('pinterest-rich-pin', 'true');
    setMeta('linkedin:owner', 'TruthForge');

    // Canonical URL
    setLink('canonical', canonicalUrl);
    
    // Favicons and icons
    setLink('icon', '/favicon.ico');
    setLink('apple-touch-icon', '/apple-touch-icon.png');

    // Structured Data (JSON-LD)
    const updateStructuredData = () => {
      // Remove existing structured data
      const existingScript = document.querySelector('script[type="application/ld+json"]');
      if (existingScript) {
        existingScript.remove();
      }

      const structuredData = {
        "@context": "https://schema.org",
        "@type": "WebApplication",
        "name": "TruthForge",
        "description": DEFAULT_DESCRIPTION,
        "url": SITE_URL,
        "applicationCategory": "UtilityApplication",
        "operatingSystem": "Any",
        "browserRequirements": "Requires JavaScript",
        "offers": {
          "@type": "Offer",
          "price": "0",
          "priceCurrency": "USD",
          "availability": "https://schema.org/InStock"
        },
        "creator": {
          "@type": "Organization",
          "name": "TruthForge",
          "url": SITE_URL
        },
        "featureList": [
          "AI-powered question analysis",
          "Multiple LLM comparison",
          "Truth-seeking metrics",
          "Community voting",
          "Bias detection"
        ]
      };

      const script = document.createElement('script');
      script.type = 'application/ld+json';
      script.textContent = JSON.stringify(structuredData);
      document.head.appendChild(script);
    };

    updateStructuredData();

  }, [fullTitle, description, keywords, canonicalUrl, fullOgImage, ogType, twitterCard, robots, author]);

  return null;
}

// SEO Configuration Presets
export const SEO_CONFIGS = {
  LANDING: {
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    keywords: DEFAULT_KEYWORDS + ", question submission, AI analysis, truth discovery"
  },
  
  HOME: {
    title: "AI Truth-Seeking Debates",
    description: "Explore comprehensive AI analysis from ChatGPT, Claude, Gemini, Perplexity, and Grok. Submit questions and discover truth through advanced metrics and community insights.",
    keywords: DEFAULT_KEYWORDS + ", AI community, question feed, truth metrics"
  },
  
  QUESTION: (questionText: string) => ({
    title: `"${questionText.slice(0, 50)}${questionText.length > 50 ? '...' : ''}"`,
    description: `Get comprehensive AI analysis on "${questionText}" from 5 leading AI models. See truth-seeking metrics, bias detection, and community discussion.`,
    keywords: DEFAULT_KEYWORDS + ", question analysis, AI responses, truth debate",
    ogType: 'article'
  }),
  
  BENCHMARKS: {
    title: "AI Model Benchmarks & Performance",
    description: "Compare ChatGPT, Claude, Gemini, Perplexity, and Grok across truth-seeking metrics. See which AI models excel at factual analysis and bias detection.",
    keywords: DEFAULT_KEYWORDS + ", AI benchmarks, model comparison, performance metrics"
  },
  
  ABOUT: {
    title: "About TruthForge",
    description: "Learn about TruthForge's mission to combat disinformation through AI-powered truth analysis. Discover how we create neutral, fact-based insights from multiple AI models.",
    keywords: DEFAULT_KEYWORDS + ", about us, mission, truth-seeking platform, disinformation, fact checking"
  },
  
  VISION: {
    title: "Empowering Veritas: Our Vision for Truthful AI",
    description: "Discover how TruthForge data powers Veritas - our revolutionary AI designed to illuminate truth. Learn how every question, vote, and comment builds the future of truthful AI.",
    keywords: DEFAULT_KEYWORDS + ", veritas, AI vision, truthful AI, future technology, data-driven AI, AI development"
  },
  
  FAQS: {
    title: "Frequently Asked Questions",
    description: "Get answers about TruthForge - how to submit questions, understand AI metrics, participate in discussions, and explore our truth-seeking platform.",
    keywords: DEFAULT_KEYWORDS + ", FAQ, help, questions, how to use, AI metrics"
  },
  
  NOT_FOUND: {
    title: "Page Not Found",
    description: "The page you're looking for doesn't exist. Return to TruthForge to explore AI-powered truth-seeking debates and analysis.",
    keywords: DEFAULT_KEYWORDS,
    robots: "noindex, nofollow"
  }
};