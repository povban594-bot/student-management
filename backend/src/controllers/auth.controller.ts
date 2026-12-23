import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import pool from '../config/db.js';
import type{ Request, Response } from 'express';

export const register = async (
    req: Request,
    res: Response
) => {
    try {
        const { name, email, password, setupKey } = req.body;

        // 1. Validate input
        if (!name || !email || !password || !setupKey) {
            return res.status(400).json({
                success: false,
                message: 'Please provide all required fields'
            });
        }

        // 2. Verify setup key
        if (setupKey !== process.env.ADMIN_SETUP_KEY) {
            return res.status(403).json({
                success: false,
                message: 'Invalid setup key'
            });
        }

        // 3. Check if an admin already exists
        const adminRole = await pool.query(
            'SELECT id FROM roles WHERE name = $1',
            ['admin']
        );

        if (adminRole.rows.length === 0) {
            return res.status(500).json({
                success: false,
                message: 'Admin role does not exist'
            });
        }

        const roleId = adminRole.rows[0].id;

        const existingAdmin = await pool.query(
            'SELECT id FROM users WHERE role_id = $1',
            [roleId]
        );

        if (existingAdmin.rows.length > 0) {
            return res.status(403).json({
                success: false,
                message: 'Admin account already exists'
            });
        }

        // 4. Check existing email
        const existingUser = await pool.query(
            'SELECT id FROM users WHERE email = $1',
            [email]
        );

        if (existingUser.rows.length > 0) {
            return res.status(409).json({
                success: false,
                message: 'Email already exists'
            });
        }

        // 5. Hash password
        const hashedPassword = await bcrypt.hash(password, 12);

        // 6. Insert admin into database
        const result = await pool.query(
            `INSERT INTO users (name, email, password, role_id)
             VALUES ($1, $2, $3, $4)
             RETURNING id, name, email, role_id, created_at`,
            [name, email, hashedPassword, roleId]
        );

        // 7. Return response
        return res.status(201).json({
            success: true,
            message: 'Admin registered successfully',
            data: result.rows[0]
        });

    } catch (error) {
        console.error('Registration error:', error);

        return res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};


export const login = async (
    req: Request,
    res: Response
) => {
    try {
        // 1. Get email and password from request
        const { email, password } = req.body;

        // 2. Validate input
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Email and password are required'
            });
        }

        // 3. Find user by email
        const result = await pool.query(
            `SELECT
                users.id,
                users.name,
                users.email,
                users.password,
                users.role_id,
                roles.name AS role
             FROM users
             JOIN roles ON users.role_id = roles.id
             WHERE users.email = $1`,
            [email]
        );

        const user = result.rows[0];

        // 4. Check if user exists and is admin
        if (!user || user.role !== 'admin') {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }

        // 5. Compare password
        const isPasswordValid = await bcrypt.compare(
            password,
            user.password
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }

        // 6. Generate JWT
        const secret = process.env.JWT_SECRET;

        if (!secret) {
            throw new Error('JWT_SECRET is not configured');
        }

        const token = jwt.sign(
            {
                id: user.id,
                role: user.role
            },
            secret,
            {
                expiresIn: '1d'
            }
        );

        // 7. Return response
        return res.status(200).json({
            success: true,
            message: 'Login successful',
            token,
            data: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error('Login error:', error);

        return res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};


export const getMe = async (
    req: Request,
    res: Response
) => {
    try {
        const userId = res.locals.user.id;

        const result = await pool.query(
            `SELECT
                users.id,
                users.name,
                users.email,
                roles.name AS role
             FROM users
             JOIN roles ON users.role_id = roles.id
             WHERE users.id = $1`,
            [userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        return res.status(200).json({
            success: true,
            data: result.rows[0]
        });

    } catch (error) {
        console.error('Get me error:', error);

        return res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};
export const logout = async (
    req: Request,
    res: Response
) => {
    return res.status(200).json({
        success: true,
        message: 'Logout successful'
    });
};
