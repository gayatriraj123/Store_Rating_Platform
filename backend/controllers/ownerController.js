const pool = require('../config/db');
const { successResponse, errorResponse } = require('../utils/response');

const dashboard = async (req, res) => {
  try {
    const [[stats]] = await pool.execute(
      `SELECT ROUND(AVG(r.rating), 2) AS averageRating,
              COUNT(r.id) AS totalRatings
       FROM stores s
       LEFT JOIN ratings r ON r.store_id = s.id
       WHERE s.owner_id = ?`,
      [req.user.id],
    );

    return successResponse(res, 200, 'Owner dashboard fetched successfully', {
      averageRating: stats.averageRating || 0,
      totalRatings: stats.totalRatings,
    });
  } catch (error) {
    return errorResponse(res, 500, 'Failed to fetch owner dashboard');
  }
};

const getRatings = async (req, res) => {
  try {
    const [ratings] = await pool.execute(
      `SELECT u.name AS userName,
              u.email,
              r.rating,
              r.created_at AS date,
              s.name AS storeName
       FROM stores s
       INNER JOIN ratings r ON r.store_id = s.id
       INNER JOIN users u ON u.id = r.user_id
       WHERE s.owner_id = ?
       ORDER BY r.created_at DESC`,
      [req.user.id],
    );

    return successResponse(res, 200, 'Ratings fetched successfully', ratings);
  } catch (error) {
    return errorResponse(res, 500, 'Failed to fetch ratings');
  }
};

module.exports = {
  dashboard,
  getRatings,
};
