import { CreateStationInput, StationItem } from '../../models';

export interface IStationCommandService {
  createStation(input: CreateStationInput): Promise<StationItem>;
}
