import { Router } from 'express';
import { getAllStudents, getStudentById } from '../controllers/student.controller.js';
import { protect } from '../middlewares/auth.middleware.js';

const router = Router();

router.get('/', protect, getAllStudents);
router.get('/:id', protect, getStudentById);

export default router;