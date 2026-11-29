'use client';

import { useEffect, useState } from 'react';
import { Quote } from 'lucide-react';

interface QuoteData {
  content: string;
  author: string;
  date: string;
}

const FALLBACK_QUOTES = [
  { content: 'Consistency is key. Keep pushing.', author: 'DailyFlow' },
  { content: 'The only bad workout is the one that didn’t happen.', author: 'Unknown' },
  { content: 'Success is the sum of small efforts repeated day in and day out.', author: 'Robert Collier' },
  { content: 'Don’t watch the clock; do what it does. Keep going.', author: 'Sam Levenson' },
  { content: 'The secret of getting ahead is getting started.', author: 'Mark Twain' },
];

export function MotivationalQuote() {
  const [quote, setQuote] = useState<QuoteData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchQuote = async () => {
      const today = new Date().toISOString().split('T')[0];
      const storageKey = `dailyflow_quote_${today}`;

      const cached = localStorage.getItem(storageKey);
      if (cached) {
        setQuote(JSON.parse(cached));
        setLoading(false);
        return;
      }

      try {
        const response = await fetch('https://api.quotable.io/random?tags=inspirational|motivational');
        if (response.ok) {
          const data = await response.json();
          const quoteData: QuoteData = {
            content: data.content,
            author: data.author,
            date: today,
          };
          localStorage.setItem(storageKey, JSON.stringify(quoteData));
          setQuote(quoteData);
        } else {
          throw new Error('API failed');
        }
      } catch {
        const randomIndex = Math.floor(Math.random() * FALLBACK_QUOTES.length);
        const fallbackQuote = {
          ...FALLBACK_QUOTES[randomIndex],
          date: today,
        };
        localStorage.setItem(storageKey, JSON.stringify(fallbackQuote));
        setQuote(fallbackQuote);
      } finally {
        setLoading(false);
      }
    };

    fetchQuote();
  }, []);

  if (loading) {
    return (
      <div className="bg-paper-2 rounded-card border border-rule p-5 h-full">
        <div className="h-5 w-36 bg-paper-3 rounded animate-pulse mb-4" />
        <div className="space-y-2">
          <div className="h-4 bg-paper-3 rounded animate-pulse" />
          <div className="h-4 bg-paper-3 rounded animate-pulse w-3/4" />
        </div>
      </div>
    );
  }

  return (
    <div className="bg-paper-2 rounded-card border border-rule p-4 sm:p-5 h-full flex flex-col">
      <div className="flex items-center gap-2 mb-3">
        <Quote className="text-ink-2 flex-shrink-0" size={16} aria-hidden="true" />
        <h3 className="text-sm sm:text-base font-semibold text-ink truncate">Motivational Quote</h3>
      </div>
      <blockquote className="flex-1">
        <p className="text-ink-2 text-sm sm:text-base leading-relaxed mb-2 line-clamp-3">
          “{quote?.content}”
        </p>
        <footer className="text-xs text-muted">
          {quote?.author}
        </footer>
      </blockquote>
    </div>
  );
}
