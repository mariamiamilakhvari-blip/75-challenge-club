import mongoose, { Schema, InferSchemaType } from 'mongoose';

// One row per user, attempt (streakStart) and bonus. A restart starts a new attempt.
const BonusCompletionSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    attemptStart: { type: String, required: true },
    bonusKey: { type: String, required: true },
    // streak bonuses: each date checked off (YYYY-MM-DD, user timezone)
    dates: { type: [String], required: true, default: [] },
    completedAt: { type: Date, required: false, default: null },
    comment: { type: String, required: false, default: '' },
    photoId: { type: Schema.Types.ObjectId, ref: 'BonusPhoto', required: false, default: null },
    // private journal: never sent to teammates
    reflection: { type: String, required: false, default: '' },
    letter: { type: String, required: false, default: '' },
    goal: { type: String, required: false, default: '' },
    // minutes logged per day (YYYY-MM-DD, user timezone)
    minutes: {
      type: [{ _id: false, date: { type: String, required: true }, minutes: { type: Number, required: true } }],
      required: true,
      default: [],
    },
  },
  { timestamps: true }
);

BonusCompletionSchema.index({ userId: 1, attemptStart: 1, bonusKey: 1 }, { unique: true });

export type BonusCompletionDocument = InferSchemaType<typeof BonusCompletionSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const BonusCompletionModel =
  mongoose.models.BonusCompletion || mongoose.model('BonusCompletion', BonusCompletionSchema);
