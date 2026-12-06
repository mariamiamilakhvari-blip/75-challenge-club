import mongoose, { Schema, InferSchemaType } from 'mongoose';

const UserChallengeSchema = new Schema(
  {
    key: { type: String, required: true },
    title: { type: String, required: true },
    days: { type: [Number], required: true, default: [] },
  },
  { _id: false }
);

// a full-screen milestone the user already saw; attempt = streakStart of that attempt
const SeenMilestoneSchema = new Schema(
  {
    attempt: { type: String, required: true },
    day: { type: Number, required: true },
  },
  { _id: false }
);

const UserSchema = new Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    passwordHash: { type: String, required: false, default: '' },
    avatar: { type: String, required: false },
    role: { type: String, enum: ['user', 'admin'], default: 'user', required: true },
    age: { type: Number, required: false },
    city: { type: String, required: false, default: '' },
    interests: { type: [String], required: true, default: [] },
    timezone: { type: String, required: true, default: 'UTC' },
    // UI language (ka | en); empty until the first signed-in visit saves the current one
    language: { type: String, enum: ['', 'ka', 'en'], required: false, default: '' },
    challenges: { type: [UserChallengeSchema], required: true, default: [] },
    published: { type: Boolean, required: true, default: false },
    teamId: { type: Schema.Types.ObjectId, ref: 'Team', required: false, default: null },
    streakStart: { type: String, required: false, default: '' },
    lastEvaluated: { type: String, required: false, default: '' },
    skipped: { type: [Schema.Types.ObjectId], required: true, default: [] },
    // personal invite link code (/invite/{code}); created the first time the user opens "Invite a friend"
    inviteCode: { type: String, required: false, index: { unique: true, sparse: true } },
    // Profile → Settings → Celebrations (confetti, day-complete card, milestone screens)
    celebrations: { type: Boolean, required: false, default: true },
    milestonesSeen: { type: [SeenMilestoneSchema], required: true, default: [] },
    // when the user agreed to the Terms of Use and Privacy Policy (sign-up checkbox or the one-time prompt)
    termsAcceptedAt: { type: Date, required: false, default: null },
    // billing (Dodo Payments); the in-app trial runs from createdAt
    subscriptionStatus: {
      type: String,
      enum: ['none', 'trialing', 'active', 'cancelled', 'expired'],
      required: true,
      default: 'none',
    },
    subscriptionPlan: { type: String, enum: ['', 'monthly', 'yearly'], required: false, default: '' },
    subscriptionId: { type: String, required: false, default: '' },
    dodoCustomerId: { type: String, required: false, default: '' },
    subscriptionPeriodEnd: { type: Date, required: false, default: null },
    // timestamp of the last applied webhook event, to ignore out-of-order deliveries
    subscriptionEventAt: { type: Date, required: false, default: null },
  },
  { timestamps: true }
);

export type UserDocument = InferSchemaType<typeof UserSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const UserModel =
  mongoose.models.User || mongoose.model('User', UserSchema);
