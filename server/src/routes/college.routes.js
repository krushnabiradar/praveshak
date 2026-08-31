import express from 'express';
import {
  getColleges,
  getPredictions,
  updateCuration,
  getCuratedColleges,
  getCollegeMetadata
} from '../controllers/college.controller.js';

const router = express.Router();

router.get('/', getColleges);
router.get('/metadata', getCollegeMetadata);
router.get('/curated', getCuratedColleges);
router.get('/predict', getPredictions);
router.patch('/:code/curation', updateCuration);

export default router;
