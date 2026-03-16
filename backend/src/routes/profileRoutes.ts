import bcrypt from 'bcryptjs';
import { Router } from 'express';
import { prisma } from '../db';
import { changePasswordSchema, updateProfileSchema } from '../validators/profileValidators';

type CountyRow = {
  id: number;
  name: string;
};

type SubCountyRow = {
  id: number;
  name: string;
  county_id: number;
};

type FarmerProfileRow = {
  id: number;
  FirstName: string | null;
  MiddleName: string | null;
  Surname: string | null;
  username: string;
  PhoneNumber: string | null;
  SexId: number | null;
  county_id: number;
  subcounty_id: number;
  countyName: string | null;
  subcountyName: string | null;
};

export const profileRouter = Router();

profileRouter.get('/counties', async (_req, res) => {
  try {
    const rows = (await prisma.$queryRawUnsafe(
      `
      SELECT id, name
      FROM countytbl
      ORDER BY name ASC
      `,
    )) as CountyRow[];

    return res.json({ items: rows.map((row) => ({ id: row.id, name: row.name })) });
  } catch (error) {
    console.error('Fetch counties error', error);
    return res.status(500).json({ error: 'Unable to fetch counties' });
  }
});

profileRouter.get('/counties/:countyId/subcounties', async (req, res) => {
  const countyId = Number(req.params.countyId);

  if (!Number.isInteger(countyId) || countyId <= 0) {
    return res.status(400).json({ error: 'countyId must be a positive integer' });
  }

  try {
    const rows = (await prisma.$queryRawUnsafe(
      `
      SELECT id, name, county_id
      FROM subcountytbl
      WHERE county_id = ?
      ORDER BY name ASC
      `,
      countyId,
    )) as SubCountyRow[];

    return res.json({
      items: rows.map((row) => ({
        id: row.id,
        name: row.name,
        countyId: row.county_id,
      })),
    });
  } catch (error) {
    console.error('Fetch subcounties error', error);
    return res.status(500).json({ error: 'Unable to fetch subcounties' });
  }
});

profileRouter.get('/farmers/:farmerId/profile', async (req, res) => {
  const farmerId = Number(req.params.farmerId);

  if (!Number.isInteger(farmerId) || farmerId <= 0) {
    return res.status(400).json({ error: 'farmerId must be a positive integer' });
  }

  try {
    const rows = (await prisma.$queryRawUnsafe(
      `
      SELECT
        fr.id,
        fr.FirstName,
        fr.MiddleName,
        fr.Surname,
        fr.username,
        fr.PhoneNumber,
        fr.SexId,
        fr.county_id,
        fr.subcounty_id,
        ct.name AS countyName,
        sct.name AS subcountyName
      FROM FarmerRegistration fr
      LEFT JOIN countytbl ct ON ct.id = fr.county_id
      LEFT JOIN subcountytbl sct ON sct.id = fr.subcounty_id
      WHERE fr.id = ?
      LIMIT 1
      `,
      farmerId,
    )) as FarmerProfileRow[];

    if (!rows.length) {
      return res.status(404).json({ error: 'Farmer not found' });
    }

    const farmer = rows[0];

    return res.json({
      item: {
        id: farmer.id,
        username: farmer.username,
        firstName: farmer.FirstName,
        middleName: farmer.MiddleName,
        surname: farmer.Surname,
        phoneNumber: farmer.PhoneNumber,
        sexId: farmer.SexId,
        countyId: farmer.county_id,
        subcountyId: farmer.subcounty_id,
        countyName: farmer.countyName,
        subcountyName: farmer.subcountyName,
      },
    });
  } catch (error) {
    console.error('Fetch farmer profile error', error);
    return res.status(500).json({ error: 'Unable to fetch farmer profile' });
  }
});

profileRouter.put('/farmers/:farmerId/profile', async (req, res) => {
  const farmerId = Number(req.params.farmerId);

  if (!Number.isInteger(farmerId) || farmerId <= 0) {
    return res.status(400).json({ error: 'farmerId must be a positive integer' });
  }

  const parsed = updateProfileSchema.safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid payload', details: parsed.error.flatten() });
  }

  const payload = parsed.data;

  try {
    const farmerRows = await prisma.$queryRawUnsafe(`SELECT id FROM FarmerRegistration WHERE id = ? LIMIT 1`, farmerId);

    if (!Array.isArray(farmerRows) || !farmerRows.length) {
      return res.status(404).json({ error: 'Farmer not found' });
    }

    const subCountyRows = (await prisma.$queryRawUnsafe(
      `
      SELECT id, county_id
      FROM subcountytbl
      WHERE id = ?
      LIMIT 1
      `,
      payload.subcountyId,
    )) as SubCountyRow[];

    if (!subCountyRows.length) {
      return res.status(400).json({ error: 'Selected subcounty does not exist' });
    }

    if (subCountyRows[0].county_id !== payload.countyId) {
      return res.status(400).json({ error: 'Selected subcounty does not belong to selected county' });
    }

    await prisma.$executeRawUnsafe(
      `
      UPDATE FarmerRegistration
      SET
        FirstName = ?,
        MiddleName = ?,
        Surname = ?,
        PhoneNumber = ?,
        SexId = ?,
        county_id = ?,
        subcounty_id = ?,
        ModifiedOn = NOW(),
        ModifiedById = ?
      WHERE id = ?
      `,
      payload.firstName,
      payload.middleName ?? null,
      payload.surname,
      payload.phoneNumber ?? null,
      payload.sexId ?? null,
      payload.countyId,
      payload.subcountyId,
      farmerId,
      farmerId,
    );

    return res.json({ message: 'Profile updated successfully' });
  } catch (error) {
    console.error('Update farmer profile error', error);
    return res.status(500).json({ error: 'Unable to update profile' });
  }
});

profileRouter.post('/farmers/:farmerId/change-password', async (req, res) => {
  const farmerId = Number(req.params.farmerId);

  if (!Number.isInteger(farmerId) || farmerId <= 0) {
    return res.status(400).json({ error: 'farmerId must be a positive integer' });
  }

  const parsed = changePasswordSchema.safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid payload', details: parsed.error.flatten() });
  }

  const payload = parsed.data;

  try {
    const rows = (await prisma.$queryRawUnsafe(
      `
      SELECT id, password
      FROM FarmerRegistration
      WHERE id = ?
      LIMIT 1
      `,
      farmerId,
    )) as Array<{ id: number; password: string }>;

    if (!rows.length) {
      return res.status(404).json({ error: 'Farmer not found' });
    }

    const farmer = rows[0];
    const isCurrentPasswordValid = await bcrypt.compare(payload.currentPassword, farmer.password);

    if (!isCurrentPasswordValid) {
      return res.status(400).json({ error: 'Current password is incorrect', code: 'INVALID_CURRENT_PASSWORD' });
    }

    const nextPasswordHash = await bcrypt.hash(payload.newPassword, 12);

    await prisma.$executeRawUnsafe(
      `
      UPDATE FarmerRegistration
      SET password = ?, ModifiedOn = NOW(), ModifiedById = ?
      WHERE id = ?
      `,
      nextPasswordHash,
      farmerId,
      farmerId,
    );

    return res.json({ message: 'Password changed successfully' });
  } catch (error) {
    console.error('Change password error', error);
    return res.status(500).json({ error: 'Unable to change password' });
  }
});
