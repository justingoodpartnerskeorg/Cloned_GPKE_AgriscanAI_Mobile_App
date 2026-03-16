# AgriScanAI Scan Backend

This backend connects to your existing MySQL database (`agreiscanai`) and exposes scan-module APIs.

## 1) Setup

1. Open terminal in `backend` folder.
2. Copy env file:

```bash
cp .env.example .env
```

3. Install dependencies:

```bash
npm install
```

4. Generate Prisma client:

```bash
npm run prisma:generate
```

## 2) Run

```bash
npm run dev
```

Server starts at `http://localhost:4000`.

## 3) Endpoints

- `GET /health`
- `POST /api/auth/login`
- `POST /api/scans`
- `GET /api/scans/:scanId`
- `GET /api/farmers/:farmerId/scans?limit=20`
- `POST /api/scans/:scanId/diagnoses`
- `POST /api/scans/:scanId/symptoms`

### Login payload (password bypass enabled for now)

`POST /api/auth/login`

```json
{
  "username": "farmer001",
  "password": "any-value-for-now"
}
```

## 4) Sample submit payload

`POST /api/scans`

```json
{
  "farmerId": 12,
  "cropTypeId": 101,
  "imageUrl": "https://example.com/scan.jpg",
  "imageMetaData": {
    "source": "mobile",
    "width": 720,
    "height": 1280
  },
  "geolocation": "-1.2921,36.8219",
  "deviceTypeId": 205,
  "status": "completed",
  "diagnoses": [
    {
      "diseaseId": 5,
      "confidenceScore": 94.5,
      "diagnosisMethod": "image"
    }
  ],
  "symptoms": [
    {
      "symptomId": 17,
      "detectedScore": 88.4
    }
  ]
}
```

## Notes

- API serializes `BIGINT` values as strings in JSON responses.
- Existing foreign keys to `systemcodedetails`, `Disease`, and `DiseaseSymptom` are preserved in DB and must reference valid IDs when submitting data.

## Expo app integration

Set API base URL in your Expo environment:

```bash
EXPO_PUBLIC_API_BASE_URL=http://localhost:4000
EXPO_PUBLIC_DEFAULT_FARMER_ID=1
EXPO_PUBLIC_DEFAULT_CROP_TYPE_ID=1
EXPO_PUBLIC_DEFAULT_DISEASE_ID=1
```

If testing on Android emulator, use:

```bash
EXPO_PUBLIC_API_BASE_URL=http://10.0.2.2:4000
```

If testing on a physical phone over internet, use your public IP and open port `4000` on your router/firewall:

```bash
EXPO_PUBLIC_API_BASE_URL=http://105.160.15.58:4000
```

For DB connectivity: your phone does not connect to MySQL directly; the backend does. Keep `DATABASE_URL` as `localhost` when backend and MySQL are on the same machine. Use the public IP in `DATABASE_URL` only if your MySQL server is intentionally exposed and reachable externally.
