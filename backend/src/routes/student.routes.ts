import { Router } from 'express';
import { getAllStudents, getStudentById,createStudent, updateStudent, deleteStudent} from '../controllers/student.controller.js';
import { protect } from '../middlewares/auth.middleware.js';

const router = Router();

router.get('/', protect, getAllStudents);
router.get('/:id', protect, getStudentById);
router.post('/', protect, createStudent);
router.put('/:id', protect, updateStudent);
router.delete('/:id', protect, deleteStudent);

export default router;