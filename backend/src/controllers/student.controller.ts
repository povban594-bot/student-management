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