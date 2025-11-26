import { useEffect, useRef, useState, useCallback } from 'react';

export interface WebSocketMessage {
    type: string;
    room?: string;
    username?: string;
    message?: string;
    timestamp?: string;
    [key: string]: any;
}

interface UseWebSocketOptions {
    url: string;
    reconnectInterval?: number;
    maxReconnectAttempts?: number;
}

interface UseWebSocketReturn {
    sendMessage: (message: WebSocketMessage) => void;
    lastMessage: WebSocketMessage | null;
    readyState: number;
    joinRoom: (room: string) => void;
    leaveRoom: () => void;
    sendChatMessage: (username: string, message: string) => void;
    isConnected: boolean;
}

export const useWebSocket = (options: UseWebSocketOptions): UseWebSocketReturn => {
    const { url, reconnectInterval = 3000, maxReconnectAttempts = 5 } = options;
    
    const wsRef = useRef<WebSocket | null>(null);
    const reconnectAttemptsRef = useRef(0);
    const reconnectTimeoutRef = useRef<number>();
    
    const [lastMessage, setLastMessage] = useState<WebSocketMessage | null>(null);
    const [readyState, setReadyState] = useState<number>(WebSocket.CONNECTING);

    const connect = useCallback(() => {
        try {
            const ws = new WebSocket(url);

            ws.onopen = () => {
                console.log('WebSocket conectado');
                setReadyState(WebSocket.OPEN);
                reconnectAttemptsRef.current = 0;
            };

            ws.onmessage = (event) => {
                try {
                    const data = JSON.parse(event.data);
                    setLastMessage(data);
                } catch (error) {
                    console.error('Erro ao parsear mensagem:', error);
                }
            };

            ws.onclose = () => {
                console.log('WebSocket desconectado');
                setReadyState(WebSocket.CLOSED);
                wsRef.current = null;

                // Tentar reconectar
                if (reconnectAttemptsRef.current < maxReconnectAttempts) {
                    reconnectAttemptsRef.current++;
                    console.log(`Tentando reconectar (${reconnectAttemptsRef.current}/${maxReconnectAttempts})...`);
                    
                    reconnectTimeoutRef.current = setTimeout(() => {
                        connect();
                    }, reconnectInterval);
                } else {
                    console.error('Número máximo de tentativas de reconexão atingido');
                }
            };

            ws.onerror = (error) => {
                console.error('Erro no WebSocket:', error);
                setReadyState(WebSocket.CLOSED);
            };

            wsRef.current = ws;
        } catch (error) {
            console.error('Erro ao criar WebSocket:', error);
        }
    }, [url, reconnectInterval, maxReconnectAttempts]);

    useEffect(() => {
        connect();

        return () => {
            if (reconnectTimeoutRef.current) {
                clearTimeout(reconnectTimeoutRef.current);
            }
            if (wsRef.current) {
                wsRef.current.close();
            }
        };
    }, [connect]);

    const sendMessage = useCallback((message: WebSocketMessage) => {
        if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
            wsRef.current.send(JSON.stringify(message));
        } else {
            console.warn('WebSocket não está conectado');
        }
    }, []);

    const joinRoom = useCallback((room: string) => {
        sendMessage({ type: 'join_room', room });
    }, [sendMessage]);

    const leaveRoom = useCallback(() => {
        sendMessage({ type: 'leave_room' });
    }, [sendMessage]);

    const sendChatMessage = useCallback((username: string, message: string) => {
        sendMessage({ 
            type: 'chat_message', 
            username, 
            message 
        });
    }, [sendMessage]);

    const isConnected = readyState === WebSocket.OPEN;

    return {
        sendMessage,
        lastMessage,
        readyState,
        joinRoom,
        leaveRoom,
        sendChatMessage,
        isConnected
    };
};
