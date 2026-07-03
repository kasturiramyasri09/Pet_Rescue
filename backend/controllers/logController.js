import pool from '../config/db.js';

/**
 * Get logs with pagination and filtering
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const getLogs = async (req, res) => {
    try {
        const { 
            page = 1, 
            limit = 50, 
            level, 
            userId, 
            startDate, 
            endDate,
            search
        } = req.query;

        const offset = (page - 1) * limit;
        const queryParams = [];
        let whereClause = 'WHERE 1=1';

        if (level) {
            whereClause += ' AND level = ?';
            queryParams.push(level);
        }

        if (userId) {
            whereClause += ' AND user_id = ?';
            queryParams.push(userId);
        }

        if (startDate) {
            whereClause += ' AND created_at >= ?';
            queryParams.push(new Date(startDate));
        }

        if (endDate) {
            whereClause += ' AND created_at <= ?';
            queryParams.push(new Date(endDate));
        }

        if (search) {
            whereClause += ' AND (message LIKE ? OR JSON_EXTRACT(meta, "$") LIKE ?)';
            const searchTerm = `%${search}%`;
            queryParams.push(searchTerm, searchTerm);
        }

        // Get total count for pagination
        const [countResult] = await pool.query(
            `SELECT COUNT(*) as total FROM logs ${whereClause}`,
            queryParams
        );
        
        const total = countResult[0].total;
        const totalPages = Math.ceil(total / limit);

        // Get paginated logs
        const [logs] = await pool.query(
            `SELECT 
                l.log_id as id,
                l.created_at as timestamp,
                l.level as action,
                l.message as details,
                u.name as userName,
                u.email as userEmail,
                l.meta
             FROM logs l
             LEFT JOIN users u ON l.user_id = u.user_id
             ${whereClause}
             ORDER BY l.created_at DESC
             LIMIT ? OFFSET ?`,
            [...queryParams, parseInt(limit), parseInt(offset)]
        );

        // Transform logs to match frontend expectations
        const formattedLogs = logs.map(log => ({
            id: log.id,
            timestamp: log.timestamp,
            action: log.action,
            details: log.details,
            userName: log.userName || 'System',
            userEmail: log.userEmail,
            meta: log.meta ? JSON.parse(log.meta) : null
        }));

        res.json({
            success: true,
            logs: formattedLogs,
            pagination: {
                total,
                page: parseInt(page),
                limit: parseInt(limit),
                totalPages
            }
        });
    } catch (error) {
        console.error('Error fetching logs:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch logs',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

/**
 * Log a message to the database
 * @param {Object} options - Log options
 * @param {string} options.level - Log level (info, warn, error, debug)
 * @param {string} options.message - Log message
 * @param {Object} [options.meta] - Additional metadata
 * @param {number} [options.userId] - ID of the user associated with the log
 * @param {Object} [options.req] - Express request object (for IP and user agent)
 */
export const logToDatabase = async ({ level, message, meta, userId, req }) => {
    try {
        const logData = {
            level,
            message,
            meta: meta ? JSON.stringify(meta) : null,
            user_id: userId || null,
            ip_address: req?.ip || null,
            user_agent: req?.get('user-agent') || null
        };

        await pool.query(
            'INSERT INTO logs (level, message, meta, user_id, ip_address, user_agent) VALUES (?, ?, ?, ?, ?, ?)',
            [
                logData.level,
                logData.message,
                logData.meta,
                logData.user_id,
                logData.ip_address,
                logData.user_agent
            ]
        );
    } catch (error) {
        console.error('Failed to log to database:', error);
        // Fallback to console if database logging fails
        console[level](
            `[${new Date().toISOString()}] ${level.toUpperCase()}: ${message}`,
            meta || ''
        );
    }
};

// Create a logger instance with different log levels
export const logger = {
    info: (message, meta, req) => 
        logToDatabase({ level: 'info', message, meta, userId: req?.user?.id, req }),
    warn: (message, meta, req) => 
        logToDatabase({ level: 'warn', message, meta, userId: req?.user?.id, req }),
    error: (message, meta, req) => 
        logToDatabase({ level: 'error', message, meta, userId: req?.user?.id, req }),
    debug: (message, meta, req) => 
        logToDatabase({ level: 'debug', message, meta, userId: req?.user?.id, req })
};
