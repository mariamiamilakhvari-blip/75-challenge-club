import { BonusCompletionDocument, BonusCompletionModel } from '@/features/bonus/schema/bonus-completion.schema';
import { BonusPhotoDocument, BonusPhotoModel } from '@/features/bonus/schema/bonus-photo.schema';
import { mongo } from '@/shared/lib/mongo';

export type BonusCompletionUpdate = {
  dates?: string[];
  completedAt?: Date | null;
  comment?: string;
  photoId?: string;
  reflection?: string;
  letter?: string;
  goal?: string;
  minutes?: { date: string; minutes: number }[];
};

export const bonusRepository = {
  async findByUser(userId: string): Promise<BonusCompletionDocument[]> {
    await mongo.connect();
    return BonusCompletionModel.find({ userId }).lean<BonusCompletionDocument[]>().exec();
  },

  async findByUsers(userIds: string[]): Promise<BonusCompletionDocument[]> {
    await mongo.connect();
    return BonusCompletionModel.find({ userId: { $in: userIds } }).lean<BonusCompletionDocument[]>().exec();
  },

  async findOne(userId: string, attemptStart: string, bonusKey: string): Promise<BonusCompletionDocument | null> {
    await mongo.connect();
    return BonusCompletionModel.findOne({ userId, attemptStart, bonusKey }).lean<BonusCompletionDocument>().exec();
  },

  async upsert(
    userId: string,
    attemptStart: string,
    bonusKey: string,
    update: BonusCompletionUpdate
  ): Promise<void> {
    await mongo.connect();
    await BonusCompletionModel.updateOne({ userId, attemptStart, bonusKey }, { $set: update }, { upsert: true });
  },

  async createPhoto(userId: string, contentType: string, data: Buffer): Promise<string> {
    await mongo.connect();
    const doc = await BonusPhotoModel.create({ userId, contentType, data });
    return doc._id.toString();
  },

  async findPhoto(id: string): Promise<BonusPhotoDocument | null> {
    await mongo.connect();
    return BonusPhotoModel.findById(id).lean<BonusPhotoDocument>().exec();
  },

  async deleteByUser(userId: string): Promise<void> {
    await mongo.connect();
    await Promise.all([BonusCompletionModel.deleteMany({ userId }), BonusPhotoModel.deleteMany({ userId })]);
  },
};
