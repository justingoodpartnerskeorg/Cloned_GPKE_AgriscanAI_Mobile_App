import { Router } from 'express';
import { prisma } from '../db';
import { createYieldEntrySchema } from '../validators/yieldValidators';

type YieldRow = {
  id: number;
  FarmerRegistrationId: number;
  MainCropId: number | null;
  AcreagePerCrop: string | number | null;
  YieldQuantityInKg: string | number | null;
  CreatedOn: Date | null;
};

type CropRow = {
  id: number;
  code_value: string;
};

export const yieldRouter = Router();

yieldRouter.get('/farmers/:farmerId/yields', async (req, res) => {
  const farmerId = Number(req.params.farmerId);
  const limitParam = req.query.limit ? Number(req.query.limit) : 50;
  const limit = Number.isInteger(limitParam) && limitParam > 0 && limitParam <= 200 ? limitParam : 50;

  if (!Number.isInteger(farmerId) || farmerId <= 0) {
    return res.status(400).json({ error: 'farmerId must be a positive integer' });
  }

  try {
    const rows = (await prisma.$queryRawUnsafe(
      `
      SELECT
        cpd.id,
        cpd.FarmerRegistrationId,
        cpd.MainCropId,
        cpd.AcreagePerCrop,
        cpd.YieldQuantityInKg,
        cpd.CreatedOn,
        scd.code_value AS cropName
      FROM cropproductiondata cpd
      LEFT JOIN systemcodedetails scd
        ON scd.id = cpd.MainCropId AND scd.code_type = 'MainCrop'
      WHERE cpd.FarmerRegistrationId = ?
      ORDER BY cpd.CreatedOn DESC, cpd.id DESC
      LIMIT ?
      `,
      farmerId,
      limit,
    )) as Array<YieldRow & { cropName: string | null }>;

    return res.json({
      items: rows.map((row) => ({
        id: row.id,
        farmerId: row.FarmerRegistrationId,
        mainCropId: row.MainCropId,
        cropName: row.cropName,
        acreagePerCrop: row.AcreagePerCrop != null ? Number(row.AcreagePerCrop) : null,
        yieldQuantityInKg: row.YieldQuantityInKg != null ? Number(row.YieldQuantityInKg) : null,
        createdOn: row.CreatedOn,
      })),
    });
  } catch (error) {
    console.error('Fetch yield entries error', error);
    return res.status(500).json({ error: 'Unable to fetch yield entries' });
  }
});

yieldRouter.post('/farmers/:farmerId/yields', async (req, res) => {
  const farmerId = Number(req.params.farmerId);

  if (!Number.isInteger(farmerId) || farmerId <= 0) {
    return res.status(400).json({ error: 'farmerId must be a positive integer' });
  }

  const parsed = createYieldEntrySchema.safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid payload', details: parsed.error.flatten() });
  }

  const payload = parsed.data;

  try {
    const farmer = await prisma.farmerRegistration.findUnique({ where: { id: farmerId }, select: { id: true } });

    if (!farmer) {
      return res.status(404).json({ error: 'Farmer not found' });
    }

    const cropRows = (await prisma.$queryRawUnsafe(
      `
      SELECT id, code_value
      FROM systemcodedetails
      WHERE id = ? AND code_type = 'MainCrop'
      LIMIT 1
      `,
      payload.mainCropId,
    )) as CropRow[];

    if (!cropRows.length) {
      return res.status(400).json({ error: "mainCropId must exist in systemcodedetails where code_type = 'MainCrop'" });
    }

    const createdOn = payload.entryDate ? new Date(payload.entryDate) : new Date();

    if (Number.isNaN(createdOn.getTime())) {
      return res.status(400).json({ error: 'entryDate must be a valid date value' });
    }

    await prisma.$executeRawUnsafe(
      `
      INSERT INTO cropproductiondata
      (FarmerRegistrationId, MainCropId, AcreagePerCrop, YieldQuantityInKg, CreatedOn, ModifiedOn, CreatedById, ModifiedById)
      VALUES (?, ?, ?, ?, ?, NULL, ?, NULL)
      `,
      farmerId,
      payload.mainCropId,
      payload.acreagePerCrop ?? null,
      payload.yieldQuantityInKg,
      createdOn,
      farmerId,
    );

    const createdRows = (await prisma.$queryRawUnsafe(
      `
      SELECT id, FarmerRegistrationId, MainCropId, AcreagePerCrop, YieldQuantityInKg, CreatedOn
      FROM cropproductiondata
      WHERE FarmerRegistrationId = ?
      ORDER BY id DESC
      LIMIT 1
      `,
      farmerId,
    )) as YieldRow[];

    const created = createdRows[0];

    return res.status(201).json({
      item: {
        id: created.id,
        farmerId: created.FarmerRegistrationId,
        mainCropId: created.MainCropId,
        cropName: cropRows[0].code_value,
        acreagePerCrop: created.AcreagePerCrop != null ? Number(created.AcreagePerCrop) : null,
        yieldQuantityInKg: created.YieldQuantityInKg != null ? Number(created.YieldQuantityInKg) : null,
        createdOn: created.CreatedOn,
      },
    });
  } catch (error) {
    console.error('Save yield entry error', error);
    return res.status(500).json({ error: 'Unable to save yield entry' });
  }
});
