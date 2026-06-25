import express from 'express';
import {
  getRecommendationsForUser, smartSearch, getReviewSummary, trackCategoryView,
} from '../controllers/aiController.js';
import { protect, optionalAuth } from '../middleware/auth.js';

const router = express.Router();

router.get('/recommendations', protect, getRecommendationsForUser);
router.get('/search', smartSearch);
router.get('/reviews/:productId/summary', getReviewSummary);
router.post('/track-category', protect, trackCategoryView);

export default router;
