import { CreateTrainInput, TrainItem } from '../../models';

export interface ITrainCommandService {
  createTrain(input: CreateTrainInput): Promise<TrainItem>;
}
