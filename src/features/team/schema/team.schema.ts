import mongoose, { Schema, InferSchemaType } from 'mongoose';

// someone joined or left; the name is kept so the notice still reads right after they leave
const TeamEventSchema = new Schema(
  {
    kind: { type: String, enum: ['joined', 'left'], required: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: true },
    at: { type: Date, required: true },
  },
  { _id: true }
);

const TeamSchema = new Schema(
  {
    members: { type: [Schema.Types.ObjectId], ref: 'User', required: true, default: [] },
    events: { type: [TeamEventSchema], required: true, default: [] },
  },
  { timestamps: true }
);

export type TeamDocument = InferSchemaType<typeof TeamSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const TeamModel =
  mongoose.models.Team || mongoose.model('Team', TeamSchema);
