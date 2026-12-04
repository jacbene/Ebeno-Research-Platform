import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import {
  listSubmissions,
  createSubmission,
  addReviewer,
  submitReview,
  deleteSubmission,
} from '../controllers/peerReviewController';

const router = Router();

router.get('/project/:projectId', authenticate, listSubmissions);
router.post('/project/:projectId', authenticate, createSubmission);
router.post('/:submissionId/reviewers', authenticate, addReviewer);
router.post('/:submissionId/reviews', authenticate, submitReview);
router.delete('/:submissionId', authenticate, deleteSubmission);

export default router;
