import type { Request, Response } from 'express';
import pool from '../config/db.js';

export const getAllStudents = async (
    req: Request,
    res: Response
) => {
    try {
        const result = await pool.query(
            'SELECT * FROM students ORDER BY id ASC'
        );

        res.status(200).json({
            success: true,
            total: result.rowCount,
            data: result.rows
        });

    } catch (error) {
        console.error('Error fetching students:', error);

        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};
export const getStudentById = async (
    req: Request,
    res: Response
) => {
    try {
        // 1. Get student ID from URL
        const { id } = req.params;

        // 2. Find student in PostgreSQL
        const result = await pool.query(
            'SELECT * FROM students WHERE id = $1',
            [id]
        );

        // 3. Check if student exists
        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Student not found'
            });
        }

        // 4. Return student information
        return res.status(200).json({
            success: true,
            data: result.rows[0]
        });

    } catch (error) {
        console.error('Error fetching student:', error);

        return res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};