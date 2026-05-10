import * as delegationService from '../services/delegationService.js';
import DelegatedPermission from '../models/DelegatedPermission.js';

// GET /api/delegations
export const getAllDelegations = async (req, res, next) => {
  try {
    const delegations = await DelegatedPermission.find()
      .populate('fromUserId', 'firstName lastName email')
      .populate('toUserId', 'firstName lastName email')
      .populate('permission', 'name description');
    res.json(delegations);
  } catch (error) {
    next(error);
  }
};

// GET /api/delegations/:id
export const getDelegationById = async (req, res, next) => {
  try {
    const delegation = await DelegatedPermission.findById(req.params.id)
      .populate('permission');
    if (!delegation) return res.status(404).json({ error: 'Delegació no trobada' });
    res.json(delegation);
  } catch (error) {
    next(error);
  }
};

// GET /api/delegations/user/:userId
export const getUserDelegations = async (req, res, next) => {
  try {
    const delegations = await DelegatedPermission.find({ toUserId: req.params.userId })
      .populate('permission', 'name category');
    res.json(delegations);
  } catch (error) {
    next(error);
  }
};

// POST /api/delegations
export const createDelegation = async (req, res, next) => {
  try {
    const { toUserId, permission, reason, daysValid } = req.body;
    const fromUserId = req.user.userId; // L'usuari autenticat és qui delega

    const result = await delegationService.delegatePermission(
      fromUserId, toUserId, permission, reason, daysValid
    );
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
};

// DELETE /api/delegations/:id (Revocar)
export const revoke = async (req, res, next) => {
  try {
    const result = await delegationService.revokeDelegation(req.params.id, req.user.userId);
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};