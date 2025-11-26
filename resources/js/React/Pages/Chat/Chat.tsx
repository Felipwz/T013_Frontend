import React, { useState, useEffect, useRef } from 'react';
import { useWebSocket, WebSocketMessage } from '../../hooks/useWebSocket';

const ROOMS = {
    SALA_AULA: 'sala_aula',
    SALA_TRABALHO: 'sala_trabalho'
};

interface ChatMessage {
    id: string;
    type: string;
    username?: string;
    message?: string;
    timestamp: string;
}

export const Chat: React.FC = () => {
    const [username, setUsername] = useState<string>('');
    const [selectedRoom, setSelectedRoom] = useState<string>('');
    const [currentRoom, setCurrentRoom] = useState<string>('');
    const [messageInput, setMessageInput] = useState<string>('');
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [isUsernameSet, setIsUsernameSet] = useState<boolean>(false);
    
    const messagesEndRef = useRef<HTMLDivElement>(null);

    // Determinar a URL do WebSocket baseado no ambiente
    const wsUrl = window.location.hostname === 'localhost' 
        ? 'ws://localhost:3000/ws'
        : `ws://${window.location.host}/ws`;

    const { lastMessage, joinRoom, sendChatMessage, isConnected } = useWebSocket({
        url: wsUrl,
        reconnectInterval: 3000,
        maxReconnectAttempts: 5
    });

    // Processar mensagens recebidas
    useEffect(() => {
        if (lastMessage) {
            const newMessage: ChatMessage = {
                id: `${Date.now()}-${Math.random()}`,
                type: lastMessage.type,
                username: lastMessage.username,
                message: lastMessage.message,
                timestamp: lastMessage.timestamp || new Date().toISOString()
            };

            setMessages(prev => [...prev, newMessage]);

            // Se for confirmação de entrada na sala
            if (lastMessage.type === 'joined_room') {
                setCurrentRoom(lastMessage.room || '');
            }
        }
    }, [lastMessage]);

    // Auto-scroll para última mensagem
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleUsernameSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (username.trim()) {
            setIsUsernameSet(true);
        }
    };

    const handleJoinRoom = (room: string) => {
        if (!isConnected) {
            alert('Aguarde a conexão com o servidor...');
            return;
        }
        setSelectedRoom(room);
        setMessages([]); // Limpar mensagens ao trocar de sala
        joinRoom(room);
    };

    const handleSendMessage = (e: React.FormEvent) => {
        e.preventDefault();
        if (messageInput.trim() && currentRoom) {
            sendChatMessage(username, messageInput.trim());
            setMessageInput('');
        }
    };

    const formatTime = (timestamp: string) => {
        const date = new Date(timestamp);
        return date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    };

    const getRoomDisplayName = (room: string) => {
        return room === ROOMS.SALA_AULA ? 'Sala Aula' : 'Sala Trabalho';
    };

    // Se o usuário ainda não definiu o nome
    if (!isUsernameSet) {
        return (
            <div className="container mt-5">
                <div className="row justify-content-center">
                    <div className="col-md-6">
                        <div className="card shadow">
                            <div className="card-body p-5">
                                <h2 className="card-title text-center mb-4">Bem-vindo ao Chat!</h2>
                                <form onSubmit={handleUsernameSubmit}>
                                    <div className="mb-3">
                                        <label htmlFor="username" className="form-label">
                                            Digite seu nome:
                                        </label>
                                        <input
                                            type="text"
                                            id="username"
                                            className="form-control form-control-lg"
                                            value={username}
                                            onChange={(e) => setUsername(e.target.value)}
                                            placeholder="Seu nome"
                                            maxLength={20}
                                            required
                                        />
                                    </div>
                                    <button 
                                        type="submit" 
                                        className="btn btn-primary btn-lg w-100"
                                    >
                                        Entrar
                                    </button>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    // Se o usuário não selecionou uma sala
    if (!currentRoom) {
        return (
            <div className="container mt-5">
                <div className="row justify-content-center">
                    <div className="col-md-8">
                        <div className="card shadow">
                            <div className="card-body p-5">
                                <h2 className="card-title text-center mb-4">
                                    Olá, {username}! Escolha uma sala:
                                </h2>
                                <div className="d-flex justify-content-center gap-3 mb-3">
                                    <span className={`badge ${isConnected ? 'bg-success' : 'bg-danger'}`}>
                                        {isConnected ? 'Conectado' : 'Desconectado'}
                                    </span>
                                </div>
                                <div className="row g-3">
                                    <div className="col-md-6">
                                        <button
                                            className="btn btn-primary btn-lg w-100 p-4"
                                            onClick={() => handleJoinRoom(ROOMS.SALA_AULA)}
                                            disabled={!isConnected}
                                        >
                                            <div>Sala Aula</div>
                                        </button>
                                    </div>
                                    <div className="col-md-6">
                                        <button
                                            className="btn btn-success btn-lg w-100 p-4"
                                            onClick={() => handleJoinRoom(ROOMS.SALA_TRABALHO)}
                                            disabled={!isConnected}
                                        >
                                            <div>Sala Trabalho</div>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    // Interface do chat
    return (
        <div className="container-fluid vh-100 d-flex flex-column p-0">
            {/* Header */}
            <div className="bg-primary text-white p-3">
                <div className="container">
                    <div className="d-flex justify-content-between align-items-center">
                        <div>
                            <h4 className="mb-0">
                                {getRoomDisplayName(currentRoom)}
                            </h4>
                            <small>Conectado como: {username}</small>
                        </div>
                        <button
                            className="btn btn-light btn-sm"
                            onClick={() => {
                                setCurrentRoom('');
                                setSelectedRoom('');
                                setMessages([]);
                            }}
                        >
                            Trocar Sala
                        </button>
                    </div>
                </div>
            </div>

            {/* Messages Area */}
            <div className="flex-grow-1 overflow-auto bg-light p-3">
                <div className="container">
                    {messages.length === 0 ? (
                        <div className="text-center text-muted mt-5">
                            <p>Nenhuma mensagem ainda. Seja o primeiro a enviar!</p>
                        </div>
                    ) : (
                        messages.map((msg) => {
                            if (msg.type === 'chat_message') {
                                const isOwnMessage = msg.username === username;
                                return (
                                    <div 
                                        key={msg.id}
                                        className={`mb-3 d-flex ${isOwnMessage ? 'justify-content-end' : 'justify-content-start'}`}
                                    >
                                        <div 
                                            className={`card ${isOwnMessage ? 'bg-primary text-white' : 'bg-white'}`}
                                            style={{ maxWidth: '70%' }}
                                        >
                                            <div className="card-body p-2">
                                                <div className="d-flex justify-content-between align-items-start mb-1">
                                                    <strong className="me-2">{msg.username}</strong>
                                                    <small className={isOwnMessage ? 'text-white-50' : 'text-muted'}>
                                                        {formatTime(msg.timestamp)}
                                                    </small>
                                                </div>
                                                <div>{msg.message}</div>
                                            </div>
                                        </div>
                                    </div>
                                );
                            } else if (msg.type === 'user_joined' || msg.type === 'user_left') {
                                return (
                                    <div key={msg.id} className="text-center my-2">
                                        <small className="badge bg-secondary">
                                            {msg.message} - {formatTime(msg.timestamp)}
                                        </small>
                                    </div>
                                );
                            }
                            return null;
                        })
                    )}
                    <div ref={messagesEndRef} />
                </div>
            </div>

            {/* Message Input */}
            <div className="bg-white border-top p-3">
                <div className="container">
                    <form onSubmit={handleSendMessage}>
                        <div className="input-group">
                            <input
                                type="text"
                                className="form-control"
                                placeholder="Digite sua mensagem..."
                                value={messageInput}
                                onChange={(e) => setMessageInput(e.target.value)}
                                disabled={!isConnected}
                            />
                            <button 
                                type="submit" 
                                className="btn btn-primary"
                                disabled={!isConnected || !messageInput.trim()}
                            >
                                Enviar
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};
