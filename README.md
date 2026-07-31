# TrainBooking

Create train only.

```
src/functions/trains/
  command-handler/handler.ts
  services/TrainCommandService.ts
  services/interfaces/ITrainCommandService.ts
  models/
  errors/
```

## Deploy

```bash
cdk deploy -c env=DEV --profile train -c namespace=jeyDev
```

## Create train

**POST** `{ApiUrl}/trains`

```json
{
  "trainId": "001",
  "name": "Colombo Fort - Badulla Express",
  "routeId": "ROUTE#001",
  "totalCoaches": 8
}
```
# train-booking-serverless-backend
