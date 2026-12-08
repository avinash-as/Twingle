import express from 'express';
import {
  updateLocation,
  getNearbyUsers,
  blockUser,
  unblockUser,
  reportUser,
  getUserProfile,
  updateProfile,
  setDiscoverable,
  getConnectedUsers,
  batchLocation,
  passUser,
  rewindLastPass,
  updateLocationSharing,
  updateNearbyDiscovery,
  updateGhostMode,
  getLocationPrivacy,
  getMapNearbyUsers,
  getProfileStats,
  incrementProfileView,
} from '../controllers/userController.js';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/validation.js';
import {
  updateLocationSchema,
  getNearbyUsersSchema,
  getUserProfileSchema,
  updateProfileSchema,
  setDiscoverableSchema,
  batchLocationSchema,
} from '../validations/schemas.js';
import { locationLimiter, scanLimiter, profileLimiter, batchLocationLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

router.use(protect);

router.post('/location', locationLimiter, validate(updateLocationSchema), updateLocation);
router.post('/location/batch', batchLocationLimiter, validate(batchLocationSchema), batchLocation);
router.post('/pass', passUser);
router.post('/rewind', rewindLastPass);
router.get('/nearby', scanLimiter, validate(getNearbyUsersSchema), getNearbyUsers);
router.get('/connected', getConnectedUsers);
router.get('/profile/:id', validate(getUserProfileSchema), getUserProfile);
router.put('/profile', profileLimiter, validate(updateProfileSchema), updateProfile);
router.put('/discoverable', profileLimiter, validate(setDiscoverableSchema), setDiscoverable);
router.get('/location/privacy', getLocationPrivacy);
router.put('/location/sharing', profileLimiter, updateLocationSharing);
router.put('/nearby-discovery', profileLimiter, updateNearbyDiscovery);
router.put('/ghost-mode', profileLimiter, updateGhostMode);
router.post('/block', profileLimiter, blockUser);
router.post('/unblock', profileLimiter, unblockUser);
router.post('/report', profileLimiter, reportUser);
router.get('/map/nearby', scanLimiter, getMapNearbyUsers);
router.get('/stats', getProfileStats);
router.post('/:id/view', incrementProfileView);

export default router;