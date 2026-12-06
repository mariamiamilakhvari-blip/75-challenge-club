import { BonusCompletionDocument, BonusCompletionModel } from '@/features/bonus/schema/bonus-completion.schema';
import { mongo } from '@/shared/lib/mongo';

export type BonusCompletionUpdate = {
  dates?: string[];
  completedAt?: Date | null;
  comment?: string;
  reflection?: string;
  letter?: string;
  goal?: string;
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

  async deleteByUser(userId: string): Promise<void> {
    await mongo.connect();
    await BonusCompletionModel.deleteMany({ userId });
  },
};
