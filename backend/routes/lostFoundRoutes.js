import express from 'express';
import { auth } from '../middleware/auth.js';
import {
  createLostPetReport,
  createFoundPetReport,
  claimFoundPet,
  getChatMessages,
  sendChatMessage,
  getUserChatRooms
} from '../controllers/lostFoundController.js';

const router = express.Router();

// -----------------------------
// LOST / FOUND
// -----------------------------
router.post('/lost', auth, createLostPetReport);
router.post('/found', auth, createFoundPetReport);
router.post('/:reportId/claim', auth, claimFoundPet);

// -----------------------------
// CHAT (✅ FIXED)
// -----------------------------
router.get('/chats', auth, getUserChatRooms);
router.get('/chats/:roomId', auth, getChatMessages);
router.post('/chats/:roomId/messages', auth, sendChatMessage);

export default router;
