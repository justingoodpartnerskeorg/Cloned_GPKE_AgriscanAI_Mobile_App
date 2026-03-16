import { Router } from 'express';
import { Prisma } from '@prisma/client';
import { prisma } from '../db';
import { toJsonSafe } from '../utils/serialize';
import {
  createDiagnosisSchema,
  createScanSchema,
  createSymptomSchema,
} from '../validators/scanValidators';

export const scanRouter = Router();

scanRouter.post('/scans', async (req, res) => {
  const parsed = createScanSchema.safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid payload', details: parsed.error.flatten() });
  }

  const payload = parsed.data;

  const farmer = await prisma.farmerRegistration.findUnique({
    where: { id: payload.farmerId },
    select: { id: true },
  });

  if (!farmer) {
    return res.status(404).json({ error: 'Farmer not found' });
  }

  const created = await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
    const scan = await tx.scan.create({
      data: {
        farmerId: payload.farmerId,
        cropTypeId: payload.cropTypeId,
        imageUrl: payload.imageUrl,
        imageMetaData: payload.imageMetaData,
        geolocation: payload.geolocation,
        deviceTypeId: payload.deviceTypeId,
        status: payload.status,
      },
    });

    if (payload.diagnoses?.length) {
      await tx.scanDiagnosis.createMany({
        data: payload.diagnoses.map((diagnosis) => ({
          scanId: scan.id,
          diseaseId: BigInt(diagnosis.diseaseId),
          confidenceScore: diagnosis.confidenceScore,
          diagnosisMethod: diagnosis.diagnosisMethod,
        })),
      });
    }

    if (payload.symptoms?.length) {
      await tx.scanSymptom.createMany({
        data: payload.symptoms.map((symptom) => ({
          scanId: scan.id,
          symptomId: BigInt(symptom.symptomId),
          detectedScore: symptom.detectedScore,
        })),
      });
    }

    return tx.scan.findUnique({
      where: { id: scan.id },
      include: {
        diagnoses: true,
        symptoms: true,
      },
    });
  });

  return res.status(201).json(toJsonSafe(created));
});

scanRouter.get('/scans/:scanId', async (req, res) => {
  const scanId = Number(req.params.scanId);

  if (!Number.isInteger(scanId) || scanId <= 0) {
    return res.status(400).json({ error: 'scanId must be a positive integer' });
  }

  const scan = await prisma.scan.findUnique({
    where: { id: BigInt(scanId) },
    include: {
      diagnoses: true,
      symptoms: true,
      farmer: {
        select: {
          id: true,
          username: true,
          firstName: true,
          surname: true,
        },
      },
    },
  });

  if (!scan) {
    return res.status(404).json({ error: 'Scan not found' });
  }

  return res.json(toJsonSafe(scan));
});

scanRouter.get('/farmers/:farmerId/scans', async (req, res) => {
  const farmerId = Number(req.params.farmerId);
  const limitParam = req.query.limit ? Number(req.query.limit) : 20;
  const limit = Number.isInteger(limitParam) && limitParam > 0 && limitParam <= 100 ? limitParam : 20;

  if (!Number.isInteger(farmerId) || farmerId <= 0) {
    return res.status(400).json({ error: 'farmerId must be a positive integer' });
  }

  const scans = await prisma.scan.findMany({
    where: { farmerId },
    include: {
      diagnoses: true,
      symptoms: true,
    },
    orderBy: { createdOn: 'desc' },
    take: limit,
  });

  return res.json(toJsonSafe(scans));
});

scanRouter.post('/scans/:scanId/diagnoses', async (req, res) => {
  const scanId = Number(req.params.scanId);

  if (!Number.isInteger(scanId) || scanId <= 0) {
    return res.status(400).json({ error: 'scanId must be a positive integer' });
  }

  const parsed = createDiagnosisSchema.safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid payload', details: parsed.error.flatten() });
  }

  const scan = await prisma.scan.findUnique({ where: { id: BigInt(scanId) }, select: { id: true } });

  if (!scan) {
    return res.status(404).json({ error: 'Scan not found' });
  }

  const diagnosis = await prisma.scanDiagnosis.create({
    data: {
      scanId: scan.id,
      diseaseId: BigInt(parsed.data.diseaseId),
      confidenceScore: parsed.data.confidenceScore,
      diagnosisMethod: parsed.data.diagnosisMethod,
    },
  });

  return res.status(201).json(toJsonSafe(diagnosis));
});

scanRouter.post('/scans/:scanId/symptoms', async (req, res) => {
  const scanId = Number(req.params.scanId);

  if (!Number.isInteger(scanId) || scanId <= 0) {
    return res.status(400).json({ error: 'scanId must be a positive integer' });
  }

  const parsed = createSymptomSchema.safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid payload', details: parsed.error.flatten() });
  }

  const scan = await prisma.scan.findUnique({ where: { id: BigInt(scanId) }, select: { id: true } });

  if (!scan) {
    return res.status(404).json({ error: 'Scan not found' });
  }

  const symptom = await prisma.scanSymptom.create({
    data: {
      scanId: scan.id,
      symptomId: BigInt(parsed.data.symptomId),
      detectedScore: parsed.data.detectedScore,
    },
  });

  return res.status(201).json(toJsonSafe(symptom));
});
