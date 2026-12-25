import type { Request, Response } from "express";
import pool from "../config/db.js";

export const getAllStudents = async (req: Request, res: Response) => {
  try {
    // 1. Get pagination values from query parameters
    const page = Number(req.query.page ?? 1);
    const limit = Number(req.query.limit ?? 10);

    // 2. Validate pagination values
    if (
      !Number.isInteger(page) ||
      !Number.isInteger(limit) ||
      page < 1 ||
      limit < 1 ||
      limit > 100
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid page or limit. Limit must be between 1 and 100.",
      });
    }

    // 3. Calculate OFFSET
    const offset = (page - 1) * limit;

    // 4. Get search keyword
    const search =
      typeof req.query.search === "string" ? req.query.search.trim() : "";

    const searchPattern = `%${search}%`;

    // 5. Build search condition
    const whereClause = search
      ? `WHERE first_name ILIKE $1
         OR last_name ILIKE $1
         OR email ILIKE $1`
      : "";

    const searchValues = search ? [searchPattern] : [];

    // 6. Count matching students
    const countResult = await pool.query(
      `SELECT COUNT(*) FROM students ${whereClause}`,
      searchValues,
    );

    const total = Number(countResult.rows[0].count);

    // 7. Get students with pagination
    const result = await pool.query(
      `SELECT *
       FROM students
       ${whereClause}
       ORDER BY id ASC
       LIMIT $${search ? 2 : 1}
       OFFSET $${search ? 3 : 2}`,
      search ? [searchPattern, limit, offset] : [limit, offset],
    );

    // 8. Calculate total pages
    const totalPages = Math.ceil(total / limit);

    // 9. Send response
    return res.status(200).json({
      success: true,
      pagination: {
        total,
        page,
        limit,
        totalPages,
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1,
      },
      data: result.rows,
    });
  } catch (error) {
    console.error("Error fetching students:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};
export const getStudentById = async (req: Request, res: Response) => {
  try {
    // 1. Get student ID from URL
    const { id } = req.params;

    // 2. Find student in PostgreSQL
    const result = await pool.query("SELECT * FROM students WHERE id = $1", [
      id,
    ]);

    // 3. Check if student exists
    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

    // 4. Return student information
    return res.status(200).json({
      success: true,
      data: result.rows[0],
    });
  } catch (error) {
    console.error("Error fetching student:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};
export const createStudent = async (req: Request, res: Response) => {
  try {
    // 1. Get student information from request body
    const { first_name, last_name, email, age } = req.body;

    // 2. Validate required fields
    if (
      !first_name ||
      !last_name ||
      !email ||
      age === undefined ||
      age === null
    ) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    // 3. Insert new student into PostgreSQL
    const result = await pool.query(
      `INSERT INTO students (first_name, last_name, email, age)
             VALUES ($1, $2, $3, $4)
             RETURNING *`,
      [first_name, last_name, email, age],
    );

    // 4. Return created student information
    return res.status(201).json({
      success: true,
      message: "Student created successfully",
      data: result.rows[0],
    });
  } catch (error) {
    console.error("Error creating student:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};
export const updateStudent = async (req: Request, res: Response) => {
  try {
    // 1. Get student ID from URL
    const { id } = req.params;

    // 2. Get updated information from request body
    const { first_name, last_name, email, age } = req.body;

    // 3. Validate required fields
    if (
      !first_name ||
      !last_name ||
      !email ||
      age === undefined ||
      age === null
    ) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    // 4. Update student in PostgreSQL
    const result = await pool.query(
      `UPDATE students
             SET first_name = $1,
                 last_name = $2,
                 email = $3,
                 age = $4
             WHERE id = $5
             RETURNING *`,
      [first_name, last_name, email, age, id],
    );

    // 5. Check if student exists
    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

    // 6. Return updated student
    return res.status(200).json({
      success: true,
      message: "Student updated successfully",
      data: result.rows[0],
    });
  } catch (error) {
    console.error("Error updating student:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};
export const deleteStudent = async (req: Request, res: Response) => {
  try {
    // 1. Get student ID from URL
    const { id } = req.params;

    // 2. Delete student from PostgreSQL
    const result = await pool.query(
      "DELETE FROM students WHERE id = $1 RETURNING *",
      [id],
    );

    // 3. Check if student exists
    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

    // 4. Return success response
    return res.status(200).json({
      success: true,
      message: "Student deleted successfully",
      data: result.rows[0],
    });
  } catch (error) {
    console.error("Error deleting student:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};
