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
}

const DEFAULT_TITLE = "TruthForge Lite";
const DEFAULT_DESCRIPTION = "Submit yes/no questions and get AI-powered truth-seeking analysis from ChatGPT, Claude, Gemini, Perplexity, and Grok. Discover comprehensive truth metrics with bias detection, confidence scoring, and community insights.";
const DEFAULT_KEYWORDS = "AI debate, truth seeking, fact checking, LLM analysis, ChatGPT, Claude, Gemini, artificial intelligence, bias detection, truth metrics";
const DEFAULT_OG_IMAGE = "/og-image.png"; // Will be generated
const SITE_URL = typeof window !== 'undefined' ? window.location.origin : 'https://truthforge-lite.replit.app';

export default function SEOHead({
  title,
  description,
  keywords = DEFAULT_KEYWORDS,
  ogImage = DEFAULT_OG_IMAGE,
  ogType = 'website',
  canonical,
  twitterCard = 'summary_large_image',
  robots = 'index, follow'
}: SEOHeadProps) {
  
  const fullTitle = title === DEFAULT_TITLE ? title : `${title} | ${DEFAULT_TITLE}`;
  // Clean canonical URL by removing query strings and fragments
  const cleanUrl = typeof window !== 'undefined' ? 
    `${window.location.origin}${window.location.pathname}` : SITE_URL;
  const canonicalUrl = canonical || cleanUrl;
  const fullOgImage = ogImage.startsWith('http') ? ogImage : `${SITE_URL}${ogImage}`;

  useEffect(() => {
    // Update document title
    document.title = fullTitle;

    // Update or create meta tags
    const updateMeta = (name: string, content: string, property?: string) => {
      const selector = property ? `meta[property="${name}"]` : `meta[name="${name}"]`;
      let meta = document.querySelector(selector) as HTMLMetaElement;
      
      if (!meta) {
        meta = document.createElement('meta');
        if (property) {
          meta.setAttribute('property', name);
        } else {
          meta.setAttribute('name', name);
        }
        document.head.appendChild(meta);
      }
      meta.setAttribute('content', content);
    };

    // Update or create link tags
    const updateLink = (rel: string, href: string) => {
      let link = document.querySelector(`link[rel="${rel}"]`) as HTMLLinkElement;
      
      if (!link) {
        link = document.createElement('link');
        link.setAttribute('rel', rel);
        document.head.appendChild(link);
      }
      link.setAttribute('href', href);
    };

    // Basic SEO meta tags
    updateMeta('description', description);
    updateMeta('keywords', keywords);
    updateMeta('author', 'TruthForge');
    updateMeta('robots', robots);
    
    // Open Graph meta tags
    updateMeta('og:title', fullTitle, true);
    updateMeta('og:description', description, true);
    updateMeta('og:type', ogType, true);
    updateMeta('og:url', canonicalUrl, true);
    updateMeta('og:image', fullOgImage, true);
    updateMeta('og:image:width', '1200', true);
    updateMeta('og:image:height', '630', true);
    updateMeta('og:image:alt', `${title} - TruthForge Lite`, true);
    updateMeta('og:site_name', 'TruthForge Lite', true);
    updateMeta('og:locale', 'en_US', true);

    // Twitter Card meta tags
    updateMeta('twitter:card', twitterCard);
    updateMeta('twitter:title', fullTitle);
    updateMeta('twitter:description', description);
    updateMeta('twitter:image', fullOgImage);
    updateMeta('twitter:image:alt', `${title} - TruthForge Lite`);
    updateMeta('twitter:site', '@TruthForge');
    updateMeta('twitter:creator', '@TruthForge');

    // Canonical URL
    updateLink('canonical', canonicalUrl);

    // Additional mobile and web app meta tags
    updateMeta('theme-color', '#2563eb');
    updateMeta('apple-mobile-web-app-capable', 'yes');
    updateMeta('apple-mobile-web-app-status-bar-style', 'default');
    updateMeta('apple-mobile-web-app-title', 'TruthForge');
    
    // Structured data for search engines
    const updateStructuredData = () => {
      const existingScript = document.querySelector('script[type="application/ld+json"]');
      if (existingScript) {
        existingScript.remove();
      }

      const structuredData = {
        "@context": "https://schema.org",
        "@type": "WebApplication",
        "name": "TruthForge Lite",
        "description": DEFAULT_DESCRIPTION,
        "url": SITE_URL,
        "applicationCategory": "UtilityApplication",
        "operatingSystem": "Any",
        "offers": {
          "@type": "Offer",
          "price": "0",
          "priceCurrency": "USD"
        },
        "creator": {
          "@type": "Organization",
          "name": "TruthForge"
        }
      };

      const script = document.createElement('script');
      script.type = 'application/ld+json';
      script.textContent = JSON.stringify(structuredData);
      document.head.appendChild(script);
    };

    updateStructuredData();

  }, [fullTitle, description, keywords, canonicalUrl, fullOgImage, ogType, twitterCard]);

  return null; // This component doesn't render anything visible
}

// Export common SEO configurations
export const SEO_CONFIGS = {
  LANDING: {
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    keywords: DEFAULT_KEYWORDS + ", question submission, AI analysis, truth discovery"
  },
  HOME: {
    title: "Truth-Seeking AI Debates",
    description: "Explore comprehensive AI analysis from multiple leading language models. Submit questions and discover truth through advanced metrics and community insights.",
    keywords: DEFAULT_KEYWORDS + ", AI community, question feed, truth metrics"
  },
  QUESTION: (questionText: string) => ({
    title: `"${questionText.slice(0, 60)}${questionText.length > 60 ? '...' : ''}"`,
    description: `Get comprehensive AI analysis on "${questionText}" from ChatGPT, Claude, Gemini, Perplexity, and Grok. See truth-seeking metrics, bias detection, and community discussion.`,
    keywords: DEFAULT_KEYWORDS + ", question analysis, AI responses, truth debate",
    ogType: 'article'
  }),
  BENCHMARKS: {
    title: "AI Model Benchmarks & Performance",
    description: "Compare the performance and accuracy of leading AI language models including ChatGPT, Claude, Gemini, Perplexity, and Grok across various truth-seeking metrics.",
    keywords: DEFAULT_KEYWORDS + ", AI benchmarks, model comparison, performance metrics"
  },
  ABOUT: {
    title: "About TruthForge",
    description: "Learn about TruthForge's mission to create a neutral arena for uncovering truths through AI debates. Discover how we combat disinformation and promote fact-based insights.",
    keywords: DEFAULT_KEYWORDS + ", about us, mission, truth-seeking platform, AI debates, bias detection"
  },
  NOT_FOUND: {
    title: "Page Not Found",
    description: "The page you're looking for doesn't exist. Return to TruthForge Lite to explore AI-powered truth-seeking debates.",
    keywords: DEFAULT_KEYWORDS,
    robots: "noindex, nofollow"
  }
};