import { JourneyPhotoDocument, JourneyPhotoModel } from '@/features/journey/schema/journey-photo.schema';
import { JourneyKind, JourneyVisibility } from '@/shared/const/journey.const';
import { mongo } from '@/shared/lib/mongo';

type PhotoFields = { secureUrl: string; publicId: string; visibility: JourneyVisibility };

export const journeyRepository = {
  async findByUser(userId: string): Promise<JourneyPhotoDocument[]> {
    await mongo.connect();
    return JourneyPhotoModel.find({ userId }).sort({ attemptStart: -1, kind: -1 }).lean<JourneyPhotoDocument[]>().exec();
  },

  async findByUserAndAttempt(userId: string, attemptStart: string): Promise<JourneyPhotoDocument[]> {
    await mongo.connect();
    return JourneyPhotoModel.find({ userId, attemptStart }).lean<JourneyPhotoDocument[]>().exec();
  },

  async findPublicByUsers(userIds: string[]): Promise<JourneyPhotoDocument[]> {
    await mongo.connect();
    return JourneyPhotoModel.find({ userId: { $in: userIds }, visibility: 'public' })
      .sort({ attemptStart: -1, kind: -1 })
      .lean<JourneyPhotoDocument[]>()
      .exec();
  },

  async findById(id: string): Promise<JourneyPhotoDocument | null> {
    await mongo.connect();
    return JourneyPhotoModel.findById(id).lean<JourneyPhotoDocument>().exec();
  },

  async findOne(userId: string, attemptStart: string, kind: JourneyKind): Promise<JourneyPhotoDocument | null> {
    await mongo.connect();
    return JourneyPhotoModel.findOne({ userId, attemptStart, kind }).lean<JourneyPhotoDocument>().exec();
  },

  async upsert(userId: string, attemptStart: string, kind: JourneyKind, fields: PhotoFields): Promise<JourneyPhotoDocument | null> {
    await mongo.connect();
    return JourneyPhotoModel.findOneAndUpdate({ userId, attemptStart, kind }, { $set: fields }, { upsert: true, new: true })
      .lean<JourneyPhotoDocument>()
      .exec();
  },

  async updateById(id: string, fields: Partial<PhotoFields>): Promise<JourneyPhotoDocument | null> {
    await mongo.connect();
    return JourneyPhotoModel.findByIdAndUpdate(id, { $set: fields }, { new: true }).lean<JourneyPhotoDocument>().exec();
  },

  async deleteById(id: string): Promise<void> {
    await mongo.connect();
    await JourneyPhotoModel.findByIdAndDelete(id);
  },

  async deleteByUser(userId: string): Promise<void> {
    await mongo.connect();
    await JourneyPhotoModel.deleteMany({ userId });
  },
};
