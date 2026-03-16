import { Router } from 'express';
import { prisma } from '../db';
import {
  createCarbonActivitySchema,
  createFinancialEntrySchema,
  financeCodeTypeSchema,
  listCarbonActivitiesSchema,
} from '../validators/financeValidators';

type SystemCodeDetailRow = {
  id: number;
  code_type: string;
  code_value: string;
  description: string | null;
};

type FinancialEntryRow = {
  id: number;
  FarmerRegistrationId: number;
  EntryType: 'Income' | 'Expense';
  Category: string;
  Amount: string | number;
  EntryDate: Date;
  Notes: string | null;
  CreatedOn: Date | null;
  ModifiedOn: Date | null;
  CreatedById: number | null;
  ModifiedById: number | null;
};

type ActivityTypeRow = {
  activity_type_id: number;
  name: string;
  unit: string | null;
  description: string | null;
};

type FarmerActivityRow = {
  farmer_activity_id: number;
  farmer_id: number;
  activity_type_id: number;
  activity_name: string;
  unit: string | null;
  value: string | number;
  reporting_year: number;
  reporting_month: number;
  created_at: Date | null;
};

const entryTypeToCodeType = (entryType: 'Income' | 'Expense') =>
  entryType === 'Income' ? 'IncomeInput' : 'ExpenseInput';

export const financeRouter = Router();

financeRouter.get('/system-code-details', async (req, res) => {
  const codeTypeParam = typeof req.query.codeType === 'string' ? req.query.codeType : undefined;

  const parsedCodeType = codeTypeParam ? financeCodeTypeSchema.safeParse(codeTypeParam) : null;

  if (codeTypeParam && (!parsedCodeType || !parsedCodeType.success)) {
    return res.status(400).json({ error: "codeType must be 'IncomeInput', 'ExpenseInput', or 'MainCrop'" });
  }

  try {
    const rows = (await prisma.$queryRawUnsafe(
      `
      SELECT id, code_type, code_value, description
      FROM systemcodedetails
      WHERE (? IS NULL OR code_type = ?)
      ORDER BY code_value ASC
      `,
      parsedCodeType?.success ? parsedCodeType.data : null,
      parsedCodeType?.success ? parsedCodeType.data : null,
    )) as SystemCodeDetailRow[];

    return res.json({
      items: rows.map((row) => ({
        id: row.id,
        codeType: row.code_type,
        codeValue: row.code_value,
        description: row.description,
      })),
    });
  } catch (error) {
    console.error('Fetch system code details error', error);
    return res.status(500).json({ error: 'Unable to fetch system code details' });
  }
});

financeRouter.get('/activity-types', async (_req, res) => {
  try {
    const rows = (await prisma.$queryRawUnsafe(
      `
      SELECT activity_type_id, name, unit, description
      FROM activitytype
      ORDER BY name ASC
      `,
    )) as ActivityTypeRow[];

    return res.json({
      items: rows.map((row) => ({
        id: row.activity_type_id,
        name: row.name,
        unit: row.unit,
        description: row.description,
      })),
    });
  } catch (error) {
    console.error('Fetch activity types error', error);
    return res.status(500).json({ error: 'Unable to fetch activity types' });
  }
});

financeRouter.get('/farmers/:farmerId/carbon-activities', async (req, res) => {
  const farmerId = Number(req.params.farmerId);

  if (!Number.isInteger(farmerId) || farmerId <= 0) {
    return res.status(400).json({ error: 'farmerId must be a positive integer' });
  }

  const parsedQuery = listCarbonActivitiesSchema.safeParse(req.query);

  if (!parsedQuery.success) {
    return res.status(400).json({ error: 'Invalid query params', details: parsedQuery.error.flatten() });
  }

  const yearFilter = parsedQuery.data.year ?? null;
  const monthFilter = parsedQuery.data.month ?? null;

  try {
    const rows = (await prisma.$queryRawUnsafe(
      `
      SELECT
        fa.farmer_activity_id,
        fa.farmer_id,
        fa.activity_type_id,
        at.name AS activity_name,
        at.unit,
        fa.value,
        fa.reporting_year,
        fa.reporting_month,
        fa.created_at
      FROM farmeractivity fa
      INNER JOIN activitytype at ON at.activity_type_id = fa.activity_type_id
      WHERE fa.farmer_id = ?
        AND (? IS NULL OR fa.reporting_year = ?)
        AND (? IS NULL OR fa.reporting_month = ?)
      ORDER BY fa.reporting_year DESC, fa.reporting_month DESC, fa.created_at DESC, fa.farmer_activity_id DESC
      `,
      farmerId,
      yearFilter,
      yearFilter,
      monthFilter,
      monthFilter,
    )) as FarmerActivityRow[];

    return res.json({
      items: rows.map((row) => ({
        id: row.farmer_activity_id,
        farmerId: row.farmer_id,
        activityTypeId: row.activity_type_id,
        activityName: row.activity_name,
        unit: row.unit,
        value: Number(row.value),
        reportingYear: row.reporting_year,
        reportingMonth: row.reporting_month,
        entryDate: `${row.reporting_year}-${String(row.reporting_month).padStart(2, '0')}-01`,
        createdAt: row.created_at,
      })),
    });
  } catch (error) {
    console.error('Fetch carbon activities error', error);
    return res.status(500).json({ error: 'Unable to fetch carbon activities' });
  }
});

financeRouter.post('/farmers/:farmerId/carbon-activities', async (req, res) => {
  const farmerId = Number(req.params.farmerId);

  if (!Number.isInteger(farmerId) || farmerId <= 0) {
    return res.status(400).json({ error: 'farmerId must be a positive integer' });
  }

  const parsed = createCarbonActivitySchema.safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid payload', details: parsed.error.flatten() });
  }

  const payload = parsed.data;

  try {
    const farmer = await prisma.farmerRegistration.findUnique({ where: { id: farmerId }, select: { id: true } });

    if (!farmer) {
      return res.status(404).json({ error: 'Farmer not found' });
    }

    const activityTypeRows = (await prisma.$queryRawUnsafe(
      `
      SELECT activity_type_id, name, unit, description
      FROM activitytype
      WHERE activity_type_id = ?
      LIMIT 1
      `,
      payload.activityTypeId,
    )) as ActivityTypeRow[];

    const activityType = activityTypeRows[0];

    if (!activityType) {
      return res.status(400).json({ error: 'activityTypeId must exist in activitytype' });
    }

    await prisma.$executeRawUnsafe(
      `
      INSERT INTO farmeractivity
      (farmer_id, activity_type_id, value, reporting_year, reporting_month, created_at)
      VALUES (?, ?, ?, ?, ?, NOW())
      `,
      farmerId,
      payload.activityTypeId,
      payload.value,
      payload.reportingYear,
      payload.reportingMonth,
    );

    const createdRows = (await prisma.$queryRawUnsafe(
      `
      SELECT
        fa.farmer_activity_id,
        fa.farmer_id,
        fa.activity_type_id,
        at.name AS activity_name,
        at.unit,
        fa.value,
        fa.reporting_year,
        fa.reporting_month,
        fa.created_at
      FROM farmeractivity fa
      INNER JOIN activitytype at ON at.activity_type_id = fa.activity_type_id
      WHERE fa.farmer_id = ?
        AND fa.activity_type_id = ?
        AND fa.reporting_year = ?
        AND fa.reporting_month = ?
      ORDER BY fa.farmer_activity_id DESC
      LIMIT 1
      `,
      farmerId,
      payload.activityTypeId,
      payload.reportingYear,
      payload.reportingMonth,
    )) as FarmerActivityRow[];

    const created = createdRows[0];

    if (!created) {
      return res.status(500).json({ error: 'Unable to load saved carbon activity' });
    }

    return res.status(201).json({
      item: {
        id: created.farmer_activity_id,
        farmerId: created.farmer_id,
        activityTypeId: created.activity_type_id,
        activityName: created.activity_name,
        unit: created.unit,
        value: Number(created.value),
        reportingYear: created.reporting_year,
        reportingMonth: created.reporting_month,
        entryDate: `${created.reporting_year}-${String(created.reporting_month).padStart(2, '0')}-01`,
        createdAt: created.created_at,
      },
    });
  } catch (error) {
    console.error('Save carbon activity error', error);
    return res.status(500).json({ error: 'Unable to save carbon activity' });
  }
});

financeRouter.get('/farmers/:farmerId/financial-entries', async (req, res) => {
  const farmerId = Number(req.params.farmerId);
  const limitParam = req.query.limit ? Number(req.query.limit) : 50;
  const limit = Number.isInteger(limitParam) && limitParam > 0 && limitParam <= 200 ? limitParam : 50;

  if (!Number.isInteger(farmerId) || farmerId <= 0) {
    return res.status(400).json({ error: 'farmerId must be a positive integer' });
  }

  try {
    const rows = (await prisma.$queryRawUnsafe(
      `
      SELECT id, FarmerRegistrationId, EntryType, Category, Amount, EntryDate, Notes, CreatedOn, ModifiedOn, CreatedById, ModifiedById
      FROM financialentries
      WHERE FarmerRegistrationId = ?
      ORDER BY EntryDate DESC, CreatedOn DESC, id DESC
      LIMIT ?
      `,
      farmerId,
      limit,
    )) as FinancialEntryRow[];

    return res.json({
      items: rows.map((row) => ({
        id: row.id,
        farmerId: row.FarmerRegistrationId,
        type: row.EntryType,
        category: row.Category,
        amount: Number(row.Amount),
        entryDate: row.EntryDate,
        notes: row.Notes,
        createdOn: row.CreatedOn,
      })),
    });
  } catch (error) {
    console.error('Fetch financial entries error', error);
    return res.status(500).json({ error: 'Unable to fetch financial entries' });
  }
});

financeRouter.post('/farmers/:farmerId/financial-entries', async (req, res) => {
  const farmerId = Number(req.params.farmerId);

  if (!Number.isInteger(farmerId) || farmerId <= 0) {
    return res.status(400).json({ error: 'farmerId must be a positive integer' });
  }

  const parsed = createFinancialEntrySchema.safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid payload', details: parsed.error.flatten() });
  }

  const payload = parsed.data;
  const requiredCodeType = entryTypeToCodeType(payload.type);

  try {
    const farmer = await prisma.farmerRegistration.findUnique({ where: { id: farmerId }, select: { id: true } });

    if (!farmer) {
      return res.status(404).json({ error: 'Farmer not found' });
    }

    const matchingCategory = (await prisma.$queryRawUnsafe(
      `
      SELECT id, code_type, code_value, description
      FROM systemcodedetails
      WHERE code_type = ? AND code_value = ?
      LIMIT 1
      `,
      requiredCodeType,
      payload.category,
    )) as SystemCodeDetailRow[];

    if (!matchingCategory.length) {
      return res.status(400).json({
        error: `Category must exist in systemcodedetails for code_type '${requiredCodeType}'`,
      });
    }

    const entryDate = payload.entryDate ? new Date(payload.entryDate) : new Date();

    if (Number.isNaN(entryDate.getTime())) {
      return res.status(400).json({ error: 'entryDate must be a valid date value' });
    }

    await prisma.$executeRawUnsafe(
      `
      INSERT INTO financialentries
      (FarmerRegistrationId, EntryType, Category, Amount, EntryDate, Notes, CreatedOn, ModifiedOn, CreatedById, ModifiedById)
      VALUES (?, ?, ?, ?, ?, ?, NOW(), NOW(), ?, NULL)
      `,
      farmerId,
      payload.type,
      payload.category,
      payload.amount,
      entryDate,
      payload.notes ?? null,
      farmerId,
    );

    const createdRows = (await prisma.$queryRawUnsafe(
      `
      SELECT id, FarmerRegistrationId, EntryType, Category, Amount, EntryDate, Notes, CreatedOn, ModifiedOn, CreatedById, ModifiedById
      FROM financialentries
      WHERE FarmerRegistrationId = ?
      ORDER BY id DESC
      LIMIT 1
      `,
      farmerId,
    )) as FinancialEntryRow[];

    const created = createdRows[0];

    return res.status(201).json({
      item: {
        id: created.id,
        farmerId: created.FarmerRegistrationId,
        type: created.EntryType,
        category: created.Category,
        amount: Number(created.Amount),
        entryDate: created.EntryDate,
        notes: created.Notes,
        createdOn: created.CreatedOn,
      },
    });
  } catch (error) {
    console.error('Save financial entry error', error);
    return res.status(500).json({ error: 'Unable to save financial entry' });
  }
});
