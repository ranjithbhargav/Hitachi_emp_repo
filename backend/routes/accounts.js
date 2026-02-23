const express = require('express');
const router = express.Router();
const db = require('../config/db');

// GET all accounts
router.get('/', async (req, res) => {
  try {
    const [accounts] = await db.query(
      'SELECT * FROM accounts WHERE is_active = TRUE ORDER BY account_name'
    );
    res.json({
      success: true,
      count: accounts.length,
      data: accounts
    });
  } catch (error) {
    console.error('Error fetching accounts:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to fetch accounts' 
    });
  }
});

// GET single account by ID
router.get('/:id', async (req, res) => {
  try {
    const [account] = await db.query(
      'SELECT * FROM accounts WHERE account_id = ?',
      [req.params.id]
    );
    
    if (account.length === 0) {
      return res.status(404).json({ 
        success: false, 
        error: 'Account not found' 
      });
    }
    
    res.json({
      success: true,
      data: account[0]
    });
  } catch (error) {
    console.error('Error fetching account:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to fetch account' 
    });
  }
});

// GET account with projects
router.get('/:id/projects', async (req, res) => {
  try {
    const query = `
      SELECT 
        a.*,
        p.project_id,
        p.project_name,
        p.project_code,
        p.project_stream,
        p.start_date,
        p.end_date,
        COUNT(DISTINCT ea.employee_id) as team_size
      FROM accounts a
      LEFT JOIN projects p ON a.account_id = p.account_id
      LEFT JOIN employee_assignments ea ON p.project_id = ea.project_id
      WHERE a.account_id = ?
      GROUP BY a.account_id, p.project_id
      ORDER BY p.project_name
    `;
    
    const [results] = await db.query(query, [req.params.id]);
    
    if (results.length === 0) {
      return res.status(404).json({ 
        success: false, 
        error: 'Account not found' 
      });
    }
    
    res.json({
      success: true,
      data: results
    });
  } catch (error) {
    console.error('Error fetching account projects:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to fetch account projects' 
    });
  }
});

// POST - Create new account
router.post('/', async (req, res) => {
  try {
    const { account_name, account_code } = req.body;
    
    if (!account_name || !account_code) {
      return res.status(400).json({ 
        success: false, 
        error: 'Missing required fields: account_name, account_code' 
      });
    }
    
    const [result] = await db.query(
      'INSERT INTO accounts (account_name, account_code) VALUES (?, ?)',
      [account_name, account_code]
    );
    
    res.status(201).json({
      success: true,
      message: 'Account created successfully',
      data: {
        account_id: result.insertId,
        account_name,
        account_code
      }
    });
  } catch (error) {
    console.error('Error creating account:', error);
    
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ 
        success: false, 
        error: 'Account code already exists' 
      });
    }
    
    res.status(500).json({ 
      success: false, 
      error: 'Failed to create account' 
    });
  }
});

// PUT - Update account
router.put('/:id', async (req, res) => {
  try {
    const { account_name, account_code, is_active } = req.body;
    
    const [result] = await db.query(
      'UPDATE accounts SET account_name = ?, account_code = ?, is_active = ? WHERE account_id = ?',
      [account_name, account_code, is_active !== undefined ? is_active : true, req.params.id]
    );
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ 
        success: false, 
        error: 'Account not found' 
      });
    }
    
    res.json({
      success: true,
      message: 'Account updated successfully'
    });
  } catch (error) {
    console.error('Error updating account:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to update account' 
    });
  }
});

// DELETE - Soft delete account
router.delete('/:id', async (req, res) => {
  try {
    const [result] = await db.query(
      'UPDATE accounts SET is_active = FALSE WHERE account_id = ?',
      [req.params.id]
    );
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ 
        success: false, 
        error: 'Account not found' 
      });
    }
    
    res.json({
      success: true,
      message: 'Account deactivated successfully'
    });
  } catch (error) {
    console.error('Error deleting account:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to delete account' 
    });
  }
});

module.exports = router;
