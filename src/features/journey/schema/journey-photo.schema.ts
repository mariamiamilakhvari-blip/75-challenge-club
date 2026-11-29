import mongoose, { Schema, InferSchemaType } from 'mongoose';

import { JOURNEY_KINDS, JOURNEY_VISIBILITIES } from '@/shared/const/journey.const';

// Before/after photo of one attempt. The image itself lives in Cloudinary; only its
// reference and visibility are stored here.
const JourneyPhotoSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    // streakStart of the attempt the photo belongs to
    attemptStart: { type: String, required: true },
    kind: { type: String, enum: JOURNEY_KINDS, required: true },
    secureUrl: { type: String, required: true },
    publicId: { type: String, required: true },
    visibility: { type: String, enum: JOURNEY_VISIBILITIES, required: true, default: 'private' },
  },
  { timestamps: true }
);

JourneyPhotoSchema.index({ userId: 1, attemptStart: 1, kind: 1 }, { unique: true });

export type JourneyPhotoDocument = InferSchemaType<typeof JourneyPhotoSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const JourneyPhotoModel = mongoose.models.JourneyPhoto || mongoose.model('JourneyPhoto', JourneyPhotoSchema);
