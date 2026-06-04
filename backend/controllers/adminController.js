const bcrypt = require('bcryptjs');
const pool = require('../config/db');
const { successResponse, errorResponse } = require('../utils/response');
const { getPagination, getSort, getPaginationMeta } = require('../utils/queryHelpers');

const dashboard = async (req, res) => {
  try {
    const [[userCount]] = await pool.execute('SELECT COUNT(*) AS totalUsers FROM users');
    const [[storeCount]] = await pool.execute('SELECT COUNT(*) AS totalStores FROM stores');
    const [[ratingCount]] = await pool.execute('SELECT COUNT(*) AS totalRatings FROM ratings');

    return successResponse(res, 200, 'Dashboard fetched successfully', {
      totalUsers: userCount.totalUsers,
      totalStores: storeCount.totalStores,
      totalRatings: ratingCount.totalRatings,
    });
  } catch (error) {
    return errorResponse(res, 500, 'Failed to fetch dashboard');
  }
};

const addUser = async (req, res) => {
  try {
    const { name, email, password, address, role } = req.body;
    const [existingUsers] = await pool.execute('SELECT id FROM users WHERE email = ?', [email]);

    if (existingUsers.length > 0) {
      return errorResponse(res, 409, 'Email is already registered');
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const [result] = await pool.execute(
      'INSERT INTO users (name, email, password, address, role) VALUES (?, ?, ?, ?, ?)',
      [name, email, hashedPassword, address || null, role],
    );

    return successResponse(res, 201, 'User created successfully', {
      id: result.insertId,
      name,
      email,
      address: address || null,
      role,
    });
  } catch (error) {
    return errorResponse(res, 500, 'Failed to create user');
  }
};

const addStore = async (req, res) => {
  try {
    const { name, email, address, owner_id } = req.body;
    const [owners] = await pool.execute(
      'SELECT id FROM users WHERE id = ? AND role = ?',
      [owner_id, 'STORE_OWNER'],
    );

    if (owners.length === 0) {
      return errorResponse(res, 400, 'owner_id must belong to a STORE_OWNER user');
    }

    const [result] = await pool.execute(
      'INSERT INTO stores (name, email, address, owner_id) VALUES (?, ?, ?, ?)',
      [name, email, address || null, owner_id],
    );

    return successResponse(res, 201, 'Store created successfully', {
      id: result.insertId,
      name,
      email,
      address: address || null,
      owner_id,
    });
  } catch (error) {
    return errorResponse(res, 500, 'Failed to create store');
  }
};

const getUsers = async (req, res) => {
  try {
    const { page, limit, offset } = getPagination(req.query);
    const { sortBy, sortOrder } = getSort(
      req.query,
      ['name', 'email', 'address', 'role', 'created_at'],
      'created_at',
    );

    const filters = [];
    const values = [];

    if (req.query.name) {
      filters.push('name LIKE ?');
      values.push(`%${req.query.name}%`);
    }

    if (req.query.email) {
      filters.push('email LIKE ?');
      values.push(`%${req.query.email}%`);
    }

    if (req.query.address) {
      filters.push('address LIKE ?');
      values.push(`%${req.query.address}%`);
    }

    if (req.query.role) {
      filters.push('role = ?');
      values.push(req.query.role);
    }

    const whereClause = filters.length ? `WHERE ${filters.join(' AND ')}` : '';
    const [[countResult]] = await pool.execute(
      `SELECT COUNT(*) AS total FROM users ${whereClause}`,
      values,
    );

    const [users] = await pool.execute(
      `SELECT id, name, email, address, role, created_at
       FROM users
       ${whereClause}
       ORDER BY ${sortBy} ${sortOrder}
       LIMIT ${limit} OFFSET ${offset}`,
      values,
    );

    return successResponse(
      res,
      200,
      'Users fetched successfully',
      users,
      getPaginationMeta(countResult.total, page, limit),
    );
  } catch (error) {
    return errorResponse(res, 500, 'Failed to fetch users');
  }
};

const getUserDetails = async (req, res) => {
  try {
    const [users] = await pool.execute(
      'SELECT id, name, email, address, role FROM users WHERE id = ?',
      [req.params.id],
    );

    if (users.length === 0) {
      return errorResponse(res, 404, 'User not found');
    }

    const user = users[0];

    if (user.role === 'STORE_OWNER') {
      const [[ratingResult]] = await pool.execute(
        `SELECT ROUND(AVG(r.rating), 2) AS averageRating
         FROM stores s
         LEFT JOIN ratings r ON r.store_id = s.id
         WHERE s.owner_id = ?`,
        [user.id],
      );

      user.averageRating = ratingResult.averageRating || 0;
    }

    return successResponse(res, 200, 'User details fetched successfully', user);
  } catch (error) {
    return errorResponse(res, 500, 'Failed to fetch user details');
  }
};

const getStores = async (req, res) => {
  try {
    const { page, limit, offset } = getPagination(req.query);
    const { sortBy, sortOrder } = getSort(
      req.query,
      ['name', 'email', 'address', 'averageRating', 'created_at'],
      'created_at',
    );

    const values = [];
    let whereClause = '';

    if (req.query.search) {
      whereClause = 'WHERE s.name LIKE ? OR s.email LIKE ? OR s.address LIKE ?';
      values.push(`%${req.query.search}%`, `%${req.query.search}%`, `%${req.query.search}%`);
    }

    const sortColumn = sortBy === 'averageRating' ? 'averageRating' : `s.${sortBy}`;
    const [[countResult]] = await pool.execute(
      `SELECT COUNT(*) AS total FROM stores s ${whereClause}`,
      values,
    );

    const [stores] = await pool.execute(
      `SELECT s.id, s.name, s.email, s.address,
              ROUND(AVG(r.rating), 2) AS averageRating
       FROM stores s
       LEFT JOIN ratings r ON r.store_id = s.id
       ${whereClause}
       GROUP BY s.id, s.name, s.email, s.address
       ORDER BY ${sortColumn} ${sortOrder}
       LIMIT ${limit} OFFSET ${offset}`,
      values,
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

module.exports = {
  dashboard,
  addUser,
  addStore,
  getUsers,
  getUserDetails,
  getStores,
};
