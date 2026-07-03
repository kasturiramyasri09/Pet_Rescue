import API from "./axiosConfig";

export const chatAPI = {
  // ✅ Get all chats for the current user
  getChats: async () => {
    try {
      console.log("Fetching chats from API...");
      const response = await API.get("/lost-found/chats");

      console.log("API raw response:", response.data);

      // 🔥 CORRECT PARSING
      const chats = Array.isArray(response?.data?.rooms)
        ? response.data.rooms
        : [];

      console.log("Processed chats:", chats);
      return chats;
    } catch (error) {
      console.error("Error in chatAPI.getChats:", error);
      return [];
    }
  },

  // ✅ Get messages for a specific chat room
  getChatMessages: async (roomId) => {
    try {
      const response = await API.get(`/lost-found/chats/${roomId}`);
      return response.data?.messages || [];
    } catch (error) {
      console.error("Error in chatAPI.getChatMessages:", error);
      throw error;
    }
  },

  // ✅ Send a message in a chat room
  sendMessage: async (roomId, message) => {
    try {
      const response = await API.post(
        `/lost-found/chats/${roomId}/messages`,
        { message }
      );
      return response.data;
    } catch (error) {
      console.error("Error in chatAPI.sendMessage:", error);
      throw error;
    }
  },

  // (optional – only if backend supports it)
  getChatRoomDetails: async (roomId) => {
    try {
      const response = await API.get(`/lost-found/chats/${roomId}/details`);
      return response.data;
    } catch (error) {
      console.error("Error in chatAPI.getChatRoomDetails:", error);
      throw error;
    }
  }
};
