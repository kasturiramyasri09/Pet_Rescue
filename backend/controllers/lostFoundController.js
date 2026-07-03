import db from '../config/db.js';

/* =========================
   HELPERS
========================= */

// Create notification
async function createNotification({ userId, adminId, title, message, type, referenceId, referenceType }) {
    await db.execute(
        `INSERT INTO notifications
         (user_id, admin_id, title, message, type, reference_id, reference_type, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, NOW())`,
        [userId || null, adminId || null, title, message, type, referenceId, referenceType]
    );
}

// Notify first admin
async function notifyAdmin({ title, message, referenceId, referenceType }) {
    const [admins] = await db.execute('SELECT admin_id FROM admins LIMIT 1');
    if (admins.length > 0) {
        await createNotification({
            adminId: admins[0].admin_id,
            title,
            message,
            type: 'ADMIN_ALERT',
            referenceId,
            referenceType
        });
    }
}

/* =========================
   LOST PET REPORT
========================= */

export const createLostPetReport = async (req, res) => {
    const userId = req.user?.user_id || req.user?.id;
    const {
        pet_name, species, breed, color, age, gender,
        description, lost_date, location,
        contact_phone, contact_email, image_url
    } = req.body;

    try {
        const [result] = await db.execute(
            `INSERT INTO reports
             (reporter_id, report_type, title, pet_name, species, breed, color, age, gender,
              description, lost_date, location, contact_phone, contact_email, image_url, status)
             VALUES (?, 'LOST', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'PENDING')`,
            [
                userId,
                `Lost ${pet_name}`,
                pet_name, species, breed, color, age, gender,
                description, lost_date, location,
                contact_phone, contact_email, image_url
            ]
        );

        await notifyAdmin({
            title: 'New Lost Pet Report',
            message: `Lost pet reported: ${pet_name} (${species})`,
            referenceId: result.insertId,
            referenceType: 'LOST_REPORT'
        });

        res.status(201).json({ success: true, reportId: result.insertId });
    } catch (err) {
        console.error('createLostPetReport error:', err);
        res.status(500).json({ success: false, message: err.message });
    }
};

/* =========================
   FOUND PET REPORT
========================= */

export const createFoundPetReport = async (req, res) => {
    const userId = req.user?.user_id || req.user?.id;
    const {
        species, breed, color, age, gender,
        description, found_date, location,
        contact_phone, contact_email, image_url
    } = req.body;

    try {
        const [result] = await db.execute(
            `INSERT INTO reports
             (reporter_id, report_type, species, breed, color, age, gender,
              description, found_date, location, contact_phone, contact_email, image_url, status)
             VALUES (?, 'FOUND', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'PENDING')`,
            [
                userId, species, breed, color, age, gender,
                description, found_date, location,
                contact_phone, contact_email, image_url
            ]
        );

        await notifyAdmin({
            title: 'New Found Pet Report',
            message: `Found pet reported (${species})`,
            referenceId: result.insertId,
            referenceType: 'FOUND_REPORT'
        });

        res.status(201).json({ success: true, reportId: result.insertId });
    } catch (err) {
        console.error('createFoundPetReport error:', err);
        res.status(500).json({ success: false, message: err.message });
    }
};

/* =========================
   CLAIM FOUND PET
========================= */

export const claimFoundPet = async (req, res) => {
    const userId = req.user?.user_id || req.user?.id;
    const { reportId } = req.params;
    const { notes } = req.body;

    if (!notes || notes.trim() === '') {
        return res.status(400).json({ success: false, message: 'Notes are required' });
    }

    try {
        // Verify the found pet report exists
        const [found] = await db.execute(
            'SELECT report_id FROM reports WHERE report_id = ? AND report_type = "FOUND"',
            [reportId]
        );

        if (found.length === 0) {
            return res.status(404).json({ success: false, message: 'Found pet report not found' });
        }

        // Create a new claim record
        const [result] = await db.execute(
            `INSERT INTO claims 
             (report_id, claimer_id, notes, status, created_at)
             VALUES (?, ?, ?, 'PENDING', NOW())`,
            [reportId, userId, notes]
        );

        // Notify admin about the new claim
        await notifyAdmin({
            title: 'New Ownership Claim',
            message: `User has claimed ownership of found pet (Report #${reportId})`,
            referenceId: result.insertId,
            referenceType: 'OWNER_CLAIM'
        });

        res.status(201).json({ 
            success: true, 
            claimId: result.insertId,
            message: 'Claim submitted for admin review' 
        });
    } catch (err) {
        console.error('claimFoundPet error:', err);
        if (err.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ 
                success: false, 
                message: 'You have already submitted a claim for this pet' 
            });
        }
        res.status(500).json({ 
            success: false, 
            message: 'Failed to process claim',
            error: process.env.NODE_ENV === 'development' ? err.message : undefined
        });
    }
};

/* =========================
   CHAT FUNCTIONALITY
========================= */

export const getChatMessages = async (req, res) => {
    try {
        const { roomId } = req.params;
        const [messages] = await db.execute(
            'SELECT * FROM chat_messages WHERE room_id = ? ORDER BY created_at ASC',
            [roomId]
        );
        res.json({ success: true, messages });
    } catch (error) {
        console.error('Error fetching chat messages:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch chat messages' });
    }
};

export const sendChatMessage = async (req, res) => {
    try {
        const { roomId } = req.params;
        const { message } = req.body;
        const userId = req.user?.user_id || req.user?.id;
        
        if (!message || message.trim() === '') {
            return res.status(400).json({ success: false, message: 'Message cannot be empty' });
        }
        
        const [result] = await db.execute(
            'INSERT INTO chat_messages (room_id, user_id, message, created_at) VALUES (?, ?, ?, NOW())',
            [roomId, userId, message]
        );
        
        res.status(201).json({
            success: true,
            messageId: result.insertId,
            message: 'Message sent successfully'
        });
    } catch (error) {
        console.error('Error sending message:', error);
        res.status(500).json({ success: false, message: 'Failed to send message' });
    }
};

export const getUserChatRooms = async (req, res) => {
  try {
    const userId = req.user?.user_id || req.user?.id;

    const [rooms] = await db.execute(
      `
      SELECT 
        cr.room_id,
        cr.status,
        cr.created_at,

        r.report_id,
        r.pet_name,
        r.species,
        r.report_type,

        (
          SELECT cm.message
          FROM chat_messages cm
          WHERE cm.room_id = cr.room_id
          ORDER BY cm.created_at DESC
          LIMIT 1
        ) AS last_message,

        (
          SELECT cm.created_at
          FROM chat_messages cm
          WHERE cm.room_id = cr.room_id
          ORDER BY cm.created_at DESC
          LIMIT 1
        ) AS last_message_at

      FROM chat_rooms cr
      JOIN chat_participants cp 
        ON cp.room_id = cr.room_id
      LEFT JOIN claim_requests c 
        ON cr.claim_id = c.claim_id
      LEFT JOIN reports r 
        ON c.report_id = r.report_id

      WHERE cp.user_id = ?
        AND cp.is_active = 1

      ORDER BY last_message_at DESC, cr.created_at DESC
      `,
      [userId]
    );

    res.json({
      success: true,
      rooms
    });

  } catch (err) {
    console.error('getUserChatRooms error:', err);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch chat rooms'
    });
  }
};

export const closeChatRoom = async (req, res) => {
    try {
        const { roomId } = req.params;
        await db.execute(
            'UPDATE chat_rooms SET status = "CLOSED" WHERE room_id = ?',
            [roomId]
        );
        res.json({ success: true, message: 'Chat room closed successfully' });
    } catch (err) {
        console.error('closeChatRoom error:', err);
        res.status(500).json({ success: false, message: 'Failed to close chat room' });
    }
};
