import { Router } from 'express';
import { getAllStudents } from '../controllers/student.controller.js';
import { protect } from '../middlewares/auth.middleware.js';

const router = Router();

router.get('/', protect, getAllStudents);

export default router;