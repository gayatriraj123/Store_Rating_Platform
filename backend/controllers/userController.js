const pool = require('../config/db');
const { successResponse, errorResponse } = require('../utils/response');
const { getPagination, getSort, getPaginationMeta } = require('../utils/queryHelpers');

const getStores = async (req, res) => {
  try {
    const { page, limit, offset } = getPagination(req.query);
    const { sortBy, sortOrder } = getSort(
      req.query,
      ['name', 'address', 'averageRating', 'created_at'],
      'created_at',
    );

    const filters = [];
    const values = [];

    if (req.query.name) {
      filters.push('s.name LIKE ?');
      values.push(`%${req.query.name}%`);
    }

    if (req.query.address) {
      filters.push('s.address LIKE ?');
      values.push(`%${req.query.address}%`);
    }

    const whereClause = filters.length ? `WHERE ${filters.join(' AND ')}` : '';
    const sortColumn = sortBy === 'averageRating' ? 'averageRating' : `s.${sortBy}`;

    const [[countResult]] = await pool.execute(
      `SELECT COUNT(*) AS total FROM stores s ${whereClause}`,
      values,
    );

    const [stores] = await pool.execute(
      `SELECT s.id, s.name, s.address,
              ROUND(AVG(r.rating), 2) AS averageRating,
              my_rating.id AS userRatingId,
              my_rating.rating AS userRating
       FROM stores s
       LEFT JOIN ratings r ON r.store_id = s.id
       LEFT JOIN ratings my_rating
         ON my_rating.store_id = s.id AND my_rating.user_id = ?
       ${whereClause}
       GROUP BY s.id, s.name, s.address, my_rating.id, my_rating.rating
       ORDER BY ${sortColumn} ${sortOrder}
       LIMIT ${limit} OFFSET ${offset}`,
      [req.user.id, ...values],
    );

    return successResponse(
      res,
      200,
      'Stores fetched successfully',
      stores.map((store) => ({ ...store, averageRating: store.averageRating || 0 })),
      getPaginationMeta(countResult.total, page, limit),
    );
  } catch (error) {
    return errorResponse(res, 500, 'Failed to fetch stores');
  }
};

const submitRating = async (req, res) => {
  try {
    const { storeId, rating } = req.body;
    const [stores] = await pool.execute('SELECT id FROM stores WHERE id = ?', [storeId]);

    if (stores.length === 0) {
      return errorResponse(res, 404, 'Store not found');
    }

    const [existingRatings] = await pool.execute(
      'SELECT id FROM ratings WHERE user_id = ? AND store_id = ?',
      [req.user.id, storeId],
    );

    if (existingRatings.length > 0) {
      return errorResponse(res, 409, 'You have already rated this store');
    }

    const [result] = await pool.execute(
      'INSERT INTO ratings (user_id, store_id, rating) VALUES (?, ?, ?)',
      [req.user.id, storeId, rating],
    );

    return successResponse(res, 201, 'Rating submitted successfully', {
      id: result.insertId,
      storeId,
      rating,
    });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return errorResponse(res, 409, 'You have already rated this store');
    }

    return errorResponse(res, 500, 'Failed to submit rating');
  }
};

const updateRating = async (req, res) => {
  try {
    const { rating } = req.body;
    const [ratings] = await pool.execute(
      'SELECT id FROM ratings WHERE id = ? AND user_id = ?',
      [req.params.id, req.user.id],
    );

    if (ratings.length === 0) {
      return errorResponse(res, 404, 'Rating not found');
    }

    await pool.execute(
      'UPDATE ratings SET rating = ? WHERE id = ? AND user_id = ?',
      [rating, req.params.id, req.user.id],
    );

    return successResponse(res, 200, 'Rating updated successfully', {
      id: Number(req.params.id),
      rating,
    });
  } catch (error) {
    return errorResponse(res, 500, 'Failed to update rating');
  }
};

const getProfile = async (req, res) => {
  try {
    const [users] = await pool.execute(
      'SELECT id, name, email, address, role, created_at FROM users WHERE id = ?',
      [req.user.id],
    );

    if (users.length === 0) {
      return errorResponse(res, 404, 'User not found');
    }

    return successResponse(res, 200, 'Profile fetched successfully', users[0]);
  } catch (error) {
    return errorResponse(res, 500, 'Failed to fetch profile');
  }
};

module.exports = {
  getStores,
  submitRating,
  updateRating,
  getProfile,
};
