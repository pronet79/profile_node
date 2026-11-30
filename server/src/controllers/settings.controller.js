import { SiteSettings } from '../models/SiteSettings.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/ApiResponse.js';

export const getPublic = asyncHandler(async (_req, res) => {
  const s = await SiteSettings.getSingleton();
  // strip nothing sensitive here — settings are public-facing site info
  return sendSuccess(res, { data: s });
});

// Nested objects are merged (not replaced) so a partial update never wipes
// sibling fields, e.g. saving only availability.status keeps the message.
const NESTED = ['social', 'seo', 'availability', 'whatsapp'];
const plain = (v) => (v?.toObject ? v.toObject() : v || {});

export const update = asyncHandler(async (req, res) => {
  const s = await SiteSettings.getSingleton();
  const { stats, ...rest } = req.body;

  for (const [key, value] of Object.entries(rest)) {
    if (NESTED.includes(key) && value && typeof value === 'object') {
      s.set(key, { ...plain(s.get(key)), ...value });
    } else {
      s.set(key, value);
    }
  }
  // Replace the stats array wholesale when provided (Mongoose tracks the change).
  if (Array.isArray(stats)) s.stats = stats;

  await s.save();
  return sendSuccess(res, { message: 'Settings updated', data: s });
});
