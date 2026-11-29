import mongoose, { Schema, InferSchemaType } from 'mongoose';

// Small resized proof photos; served only to the owner and their teammates.
const BonusPhotoSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    contentType: { type: String, required: true },
    data: { type: Buffer, required: true },
  },
  { timestamps: true }
);

export type BonusPhotoDocument = InferSchemaType<typeof BonusPhotoSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const BonusPhotoModel = mongoose.models.BonusPhoto || mongoose.model('BonusPhoto', BonusPhotoSchema);
