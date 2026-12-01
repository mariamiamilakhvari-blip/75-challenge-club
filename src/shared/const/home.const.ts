// texts: messages/*.json → home.steps.<id>
export type HowItWorksStep = {
  step: string;
  id: 'pick' | 'team' | 'checkin';
  icon: 'list' | 'users' | 'flame';
};

export const HOW_IT_WORKS: HowItWorksStep[] = [
  { step: '1', id: 'pick', icon: 'list' },
  { step: '2', id: 'team', icon: 'users' },
  { step: '3', id: 'checkin', icon: 'flame' },
];
