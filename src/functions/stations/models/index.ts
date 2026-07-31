export interface CreateStationInput {
  routeId: string;
  stationId: string;
  name: string;
  order: number;
}

export interface StationItem {
  PK: string;
  SK: string;
  stationId: string;
  name: string;
  order: number;
}
