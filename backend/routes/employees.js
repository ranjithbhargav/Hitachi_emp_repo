const express = require('express');
const router = express.Router();
const db = require('../config/db');

// GET all employees
router.get('/', async (req, res) => {
  try {
    const [employees] = await db.query(
      'SELECT * FROM employees WHERE is_active = TRUE ORDER BY employee_name'
    );
    res.json({
      success: true,
      count: employees.length,
      data: employees
    });
  } catch (error) {
    console.error('Error fetching employees:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to fetch employees' 
    });
  }
});

// GET single employee by ID
router.get('/:id', async (req, res) => {
  try {
    const [employee] = await db.query(
      'SELECT * FROM employees WHERE employee_id = ?',
      [req.params.id]
    );
    
    if (employee.length === 0) {
      return res.status(404).json({ 
        success: false, 
        error: 'Employee not found' 
      });
    }
    
    res.json({
      success: true,
      data: employee[0]
    });
  } catch (error) {
    console.error('Error fetching employee:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to fetch employee' 
    });
  }
});

// GET employee with their assignments
router.get('/:id/assignments', async (req, res) => {
  try {
    const query = `
      SELECT 
        e.*,
        ea.assignment_id,
        ea.start_date,
        ea.end_date,
        ea.is_billable,
        ea.allocation_percentage,
        ea.role,
        a.account_name,
        p.project_name,
        p.project_code
      FROM employees e
      LEFT JOIN employee_assignments ea ON e.employee_id = ea.employee_id
      LEFT JOIN accounts a ON ea.account_id = a.account_id
      LEFT JOIN projects p ON ea.project_id = p.project_id
      WHERE e.employee_id = ?
      ORDER BY ea.start_date DESC
    `;
    
    const [results] = await db.query(query, [req.params.id]);
    
    if (results.length === 0) {
      return res.status(404).json({ 
        success: false, 
        error: 'Employee not found' 
      });
    }
    
    res.json({
      success: true,
      data: results
    });
  } catch (error) {
    console.error('Error fetching employee assignments:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to fetch employee assignments' 
    });
  }
});

// POST - Create new employee
router.post('/', async (req, res) => {
  try {
    const { employee_name, email, date_of_hire, date_of_birth, team } = req.body;
    
    // Validation
    if (!employee_name || !email || !date_of_hire) {
      return res.status(400).json({ 
        success: false, 
        error: 'Missing required fields: employee_name, email, date_of_hire' 
      });
    }
    
    const query = `
      INSERT INTO employees (employee_name, email, date_of_hire, date_of_birth, team)
      VALUES (?, ?, ?, ?, ?)
    `;
    
    const [result] = await db.query(query, [
      employee_name, 
      email, 
      date_of_hire, 
      date_of_birth || null, 
      team || null
    ]);
    
    res.status(201).json({
      success: true,
      message: 'Employee created successfully',
      data: {
        employee_id: result.insertId,
        employee_name,
        email
      }
    });
  } catch (error) {
    console.error('Error creating employee:', error);
    
    // Handle duplicate email
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ 
        success: false, 
        error: 'Email already exists' 
      });
    }
    
    res.status(500).json({ 
      success: false, 
      error: 'Failed to create employee' 
    });
  }
});

// PUT - Update employee
router.put('/:id', async (req, res) => {
  try {
    const { employee_name, email, date_of_hire, date_of_birth, team, is_active } = req.body;
    
    const query = `
      UPDATE employees 
      SET employee_name = ?, 
          email = ?, 
          date_of_hire = ?, 
          date_of_birth = ?, 
          team = ?,
          is_active = ?
      WHERE employee_id = ?
    `;
    
    const [result] = await db.query(query, [
      employee_name, 
      email, 
      date_of_hire, 
      date_of_birth, 
      team,
      is_active !== undefined ? is_active : true,
      req.params.id
    ]);
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ 
        success: false, 
        error: 'Employee not found' 
      });
    }
    
    res.json({
      success: true,
      message: 'Employee updated successfully'
    });
  } catch (error) {
    console.error('Error updating employee:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to update employee' 
    });
  }
});

// DELETE - Soft delete employee (set is_active = false)
router.delete('/:id', async (req, res) => {
  try {
    const [result] = await db.query(
      'UPDATE employees SET is_active = FALSE WHERE employee_id = ?',
      [req.params.id]
    );
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ 
        success: false, 
        error: 'Employee not found' 
      });
    }
    
    res.json({
      success: true,
      message: 'Employee deactivated successfully'
    });
  } catch (error) {
    console.error('Error deleting employee:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to delete employee' 
    });
  }
});

module.exports = router;
