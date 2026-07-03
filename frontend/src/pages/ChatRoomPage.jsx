import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { chatAPI } from '../api/chatAPI';
import { toast } from 'react-toastify';
import { format } from 'date-fns';
import { FaPaperPlane } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';

const ChatRoomPage = () => {
  const { roomId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const messagesEndRef = useRef(null);
  
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [roomDetails, setRoomDetails] = useState(null);
  const [isSending, setIsSending] = useState(false);

  // Fetch chat room messages and details
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        setError(null);
        
        // Fetch messages
        const messagesData = await chatAPI.getChatMessages(roomId);
        setMessages(messagesData);
        
        // Fetch room details
        const details = await chatAPI.getChatRoomDetails(roomId);
        setRoomDetails(details);
        
      } catch (err) {
        console.error('Error fetching chat data:', err);
        setError('Failed to load chat. Please try again later.');
        toast.error('Failed to load chat');
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [roomId]);

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    
    if (!newMessage.trim()) return;
    if (roomDetails?.status === 'CLOSED') return;
    
    const messageToSend = newMessage.trim();
    setNewMessage('');
    
    // Optimistic update
    const tempId = Date.now();
    const tempMessage = {
      _id: tempId,
      sender: { _id: user._id, name: user.name },
      message: messageToSend,
      createdAt: new Date().toISOString(),
      isSending: true
    };
    
    setMessages(prev => [...prev, tempMessage]);
    
    try {
      setIsSending(true);
      await chatAPI.sendMessage(roomId, messageToSend);
      
      // Remove temp message and get fresh messages
      const updatedMessages = await chatAPI.getChatMessages(roomId);
      setMessages(updatedMessages);
      
    } catch (err) {
      console.error('Error sending message:', err);
      toast.error('Failed to send message');
      
      // Remove the optimistic message on error
      setMessages(prev => prev.filter(msg => msg._id !== tempId));
    } finally {
      setIsSending(false);
    }
  };

  const isChatClosed = roomDetails?.status === 'CLOSED';

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading chat...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center p-6 max-w-md bg-red-50 rounded-lg">
          <p className="text-red-600 font-medium">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-4 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-white shadow-sm p-4 border-b">
        <div className="container mx-auto">
          <div className="flex justify-between items-center">
            <h1 className="text-xl font-semibold">
              {roomDetails?.otherUser?.name || 'Chat Room'}
            </h1>
            {isChatClosed && (
              <span className="px-3 py-1 bg-red-100 text-red-800 text-sm font-medium rounded-full">
                Chat Closed
              </span>
            )}
          </div>
        </div>
      </header>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <p className="text-gray-500">No messages yet. Start the conversation!</p>
          </div>
        ) : (
          messages.map((message) => {
            const isCurrentUser = message.sender._id === user._id;
            const messageDate = new Date(message.createdAt);
            const formattedTime = format(messageDate, 'h:mm a');
            
            return (
              <div
                key={message._id}
                className={`flex ${isCurrentUser ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                    isCurrentUser
                      ? 'bg-blue-500 text-white rounded-br-none'
                      : 'bg-white border border-gray-200 rounded-bl-none'
                  }`}
                >
                  {!isCurrentUser && (
                    <p className="font-medium text-sm text-gray-700">
                      {message.sender.name}
                    </p>
                  )}
                  <p className="break-words">{message.message}</p>
                  <p
                    className={`text-xs mt-1 ${
                      isCurrentUser ? 'text-blue-100' : 'text-gray-500'
                    }`}
                  >
                    {formattedTime}
                    {message.isSending && ' • Sending...'}
                  </p>
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Message Input */}
      <div className="bg-white border-t p-4">
        {isChatClosed ? (
          <div className="text-center py-4 text-gray-500">
            This chat has been closed by admin
          </div>
        ) : (
          <form onSubmit={handleSendMessage} className="flex gap-2">
            <input
              type="text"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="Type a message..."
              className="flex-1 border border-gray-300 rounded-full px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              disabled={isSending}
            />
            <button
              type="submit"
              disabled={!newMessage.trim() || isSending}
              className="bg-blue-500 text-white p-2 rounded-full hover:bg-blue-600 disabled:bg-blue-300 transition-colors"
            >
              <FaPaperPlane />
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default ChatRoomPage;
