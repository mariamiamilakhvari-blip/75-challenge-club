import { TeamDocument, TeamModel } from '@/features/team/schema/team.schema';
import { TeamEventKind } from '@/features/team/types/team.types';
import { MAX_TEAM_EVENTS } from '@/shared/const/discover.const';
import { mongo } from '@/shared/lib/mongo';

export const teamRepository = {
  async findById(id: string): Promise<TeamDocument | null> {
    await mongo.connect();
    return TeamModel.findById(id).lean<TeamDocument>().exec();
  },

  async findByIds(ids: string[]): Promise<TeamDocument[]> {
    await mongo.connect();
    return TeamModel.find({ _id: { $in: ids } }).lean<TeamDocument[]>().exec();
  },

  // teams with fewer than maxSize members, newest first
  async findWithSpaceExcept(excludeIds: string[], maxSize: number): Promise<TeamDocument[]> {
    await mongo.connect();
    return TeamModel.find({ _id: { $nin: excludeIds }, [`members.${maxSize - 1}`]: { $exists: false }, 'members.0': { $exists: true } })
      .sort({ createdAt: -1 })
      .limit(200)
      .lean<TeamDocument[]>()
      .exec();
  },

  async create(members: string[]): Promise<string> {
    await mongo.connect();
    const doc = await TeamModel.create({ members });
    return doc._id.toString();
  },

  async addMember(teamId: string, userId: string): Promise<void> {
    await mongo.connect();
    await TeamModel.updateOne({ _id: teamId }, { $addToSet: { members: userId } });
  },

  async removeMember(teamId: string, userId: string): Promise<void> {
    await mongo.connect();
    await TeamModel.updateOne({ _id: teamId }, { $pull: { members: userId } });
  },

  // keeps only the newest MAX_TEAM_EVENTS
  async addEvent(teamId: string, event: { kind: TeamEventKind; userId: string; name: string; at: Date }): Promise<void> {
    await mongo.connect();
    await TeamModel.updateOne({ _id: teamId }, { $push: { events: { $each: [event], $slice: -MAX_TEAM_EVENTS } } });
  },

  // "{name} joined / left the team" notices that carry the user's name
  async removeEventsByUser(userId: string): Promise<void> {
    await mongo.connect();
    await TeamModel.updateMany({ 'events.userId': userId }, { $pull: { events: { userId } } });
  },

  async deleteById(teamId: string): Promise<void> {
    await mongo.connect();
    await TeamModel.findByIdAndDelete(teamId);
  },
};
