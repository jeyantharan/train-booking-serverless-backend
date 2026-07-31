export interface CreateTrainInput {
  trainId: string;
  name: string;
  routeId: string;
  totalCoaches: number;
}

export interface TrainItem {
  PK: string;
  SK: string;
  trainId: string;
  name: string;
  routeId: string;
  totalCoaches: number;
  createdAt: string;
}
