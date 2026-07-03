import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { chatAPI } from '../api/chatAPI';
import { FaComments, FaExclamationCircle } from 'react-icons/fa';

const MyChats = () => {
  const [chats, setChats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  /* =========================
     FETCH USER CHATS
  ========================= */
  useEffect(() => {
    let isMounted = true;

    const fetchChats = async () => {
      try {
        setLoading(true);

        // ✅ chatAPI already returns rooms array
        const rooms = await chatAPI.getChats();

        if (isMounted) {
          setChats(Array.isArray(rooms) ? rooms : []);
          setError(null);
        }
      } catch (err) {
        console.error('Failed to fetch chats:', err);
        if (isMounted) {
          setError('Failed to load chats. Please try again.');
          setChats([]);
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchChats();
    return () => {
      isMounted = false;
    };
  }, []);

  /* =========================
     CHAT CLICK
  ========================= */
  const handleChatClick = (roomId) => {
    if (!roomId) return;
    navigate(`/chats/${roomId}`); // ✅ correct route
  };

  /* =========================
     UI STATES
  ========================= */
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-teal-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="bg-red-50 border-l-4 border-red-400 p-4 flex items-center gap-2">
          <FaExclamationCircle className="text-red-500" />
          <p className="text-red-700 text-sm">{error}</p>
        </div>
      </div>
    );
  }

  /* =========================
     MAIN UI
  ========================= */
  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-800">My Chats</h1>
        <p className="text-gray-600">
          Connect with other pet lovers and rescuers
        </p>
      </div>

      {chats.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg shadow-sm border">
          <FaComments className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-lg font-medium text-gray-900">
            No chats yet
          </h3>
          <p className="mt-1 text-sm text-gray-500">
            Chats will appear after admin verification.
          </p>
        </div>
      ) : (
        <div className="bg-white shadow rounded-lg overflow-hidden">
          <ul className="divide-y">
            {chats.map((chat) => (
              <li
                key={chat.room_id}
                onClick={() => handleChatClick(chat.room_id)}
                className="px-4 py-4 cursor-pointer hover:bg-gray-50 flex justify-between items-center"
              >
                <div>
                  <p className="text-sm font-semibold text-teal-700">
                    {chat.pet_name || 'Pet'}
                  </p>
                  <p className="text-sm text-gray-500">
                    {chat.last_message || 'No messages yet'}
                  </p>
                </div>
                <span className="text-gray-400 text-xl">›</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default MyChats;
