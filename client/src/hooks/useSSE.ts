import { useEffect, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';

interface SSEEvent {
  type: string;
  payload: any;
}

interface UseSSEOptions {
  questionId: string;
  enabled?: boolean;
  onEvent?: (event: SSEEvent) => void;
}

export function useSSE({ questionId, enabled = true, onEvent }: UseSSEOptions) {
  const queryClient = useQueryClient();
  const eventSourceRef = useRef<EventSource | null>(null);
  const [connectionStatus, setConnectionStatus] = useState<'connecting' | 'connected' | 'disconnected' | 'error'>('disconnected');
  const [lastEvent, setLastEvent] = useState<SSEEvent | null>(null);

  useEffect(() => {
    if (!enabled || !questionId) return;

    const connectSSE = () => {
      setConnectionStatus('connecting');
      
      const eventSource = new EventSource(`/api/questions/${questionId}/stream`);
      eventSourceRef.current = eventSource;

      eventSource.onopen = () => {
        setConnectionStatus('connected');
      };

      eventSource.onmessage = (event) => {
        try {
          const data: SSEEvent = JSON.parse(event.data);
          setLastEvent(data);
          onEvent?.(data);

          // Update React Query cache based on event type
          switch (data.type) {
            case 'llm_complete':
              // Refresh the question data to get the latest LLM responses
              queryClient.invalidateQueries({ queryKey: ['/api/questions', questionId] });
              break;
              
            case 'metrics_update':
              // Update metrics in the cache
              queryClient.setQueryData(['/api/questions', questionId], (oldData: any) => {
                if (!oldData) return oldData;
                return {
                  ...oldData,
                  metrics: data.payload
                };
              });
              break;
              
            case 'processing_complete':
              // Final refresh to ensure we have all data
              queryClient.invalidateQueries({ queryKey: ['/api/questions', questionId] });
              break;
          }
        } catch (error) {
          console.error('Failed to parse SSE event:', error);
        }
      };

      eventSource.onerror = (error) => {
        console.error('SSE connection error:', error);
        setConnectionStatus('error');
        
        // Attempt to reconnect after 3 seconds
        setTimeout(() => {
          if (eventSourceRef.current?.readyState === EventSource.CLOSED) {
            connectSSE();
          }
        }, 3000);
      };
    };

    connectSSE();

    return () => {
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
        eventSourceRef.current = null;
      }
      setConnectionStatus('disconnected');
    };
  }, [questionId, enabled, queryClient, onEvent]);

  return {
    connectionStatus,
    lastEvent,
    disconnect: () => {
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
        eventSourceRef.current = null;
        setConnectionStatus('disconnected');
      }
    }
  };
}