const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL ?? 'http://192.168.100.30:5020';

export class ApiError extends Error {
  status: number;
  code?: string;

  constructor(message: string, status: number, code?: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

export type LoginInput = {
  username: string;
  password: string;
};

export type LoginResponse = {
  success: boolean;           // From your backend
  message: string;            // From your backend
  farmer_id?: number;         // From your backend
  first_name?: string | null; // From your backend
  surname?: string | null;    // From your backend
};

export type CreateDiagnosisInput = {
  diseaseId: number;
  confidenceScore: number;
  diagnosisMethod?: 'image' | 'symptom' | 'hybrid';
};

export type CreateSymptomInput = {
  symptomId: number;
  detectedScore?: number;
};

export type CreateScanInput = {
  farmerId: number;
  cropTypeId: number;
  imageUrl?: string;
  imageMetaData?: Record<string, unknown>;
  geolocation?: string;
  deviceTypeId?: number;
  status?: 'pending' | 'processing' | 'completed' | 'failed';
  diagnoses?: CreateDiagnosisInput[];
  symptoms?: CreateSymptomInput[];
};

export type ChatMessageInput = {
  role: 'assistant' | 'user';
  text: string;
  time?: string;
};

export type SaveChatSessionInput = {
  conversationId?: string;
  topic?: string;
  messages: ChatMessageInput[];
};

export type ChatSessionResponse = {
  id: string;
  title: string;
  updatedAt: string;
  messages: Array<{
    id: string;
    role: 'assistant' | 'user';
    text: string;
    time: string;
  }>;
};

export type SystemCodeDetailItem = {
  id: number;
  codeType: string;
  codeValue: string;
  description: string | null;
};

export type FinancialEntryItem = {
  id: number;
  farmerId: number;
  type: 'Income' | 'Expense';
  category: string;
  amount: number;
  entryDate: string;
  notes: string | null;
  createdOn: string | null;
};

export type ActivityTypeItem = {
  id: number;
  name: string;
  unit: string | null;
  description: string | null;
};

export type CarbonActivityItem = {
  id: number;
  farmerId: number;
  activityTypeId: number;
  activityName: string;
  unit: string | null;
  value: number;
  reportingYear: number;
  reportingMonth: number;
  entryDate: string;
  createdAt: string | null;
};

export type YieldEntryItem = {
  id: number;
  farmerId: number;
  mainCropId: number | null;
  cropName: string | null;
  acreagePerCrop: number | null;
  yieldQuantityInKg: number | null;
  createdOn: string | null;
};

export type CountyItem = {
  id: number;
  name: string;
};

export type SubCountyItem = {
  id: number;
  name: string;
  countyId: number;
};

export type FarmerProfileItem = {
  id: number;
  username: string;
  firstName: string | null;
  middleName: string | null;
  surname: string | null;
  phoneNumber: string | null;
  sexId: number | null;
  countyId: number;
  subcountyId: number;
  countyName: string | null;
  subcountyName: string | null;
};

// In scanApi.ts - UPDATE the error handling in request() function:

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
    ...init,
  });

  if (!response.ok) {
    const contentType = response.headers.get('content-type') ?? '';

    if (contentType.includes('application/json')) {
      // FastAPI returns 401 errors with a "detail" field, not "error"
      const errorBody = (await response.json()) as { detail?: string; code?: string };
      throw new ApiError(
          errorBody.detail ?? `API ${response.status}`,  // Changed from errorBody.error
          response.status,
          errorBody.code
      );
    }

    const errorBody = await response.text();
    throw new ApiError(errorBody || `API ${response.status}`, response.status);
  }

  return (await response.json()) as T;
}
export async function createScan(payload: CreateScanInput) {
  return request('/api/scans', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function getScan(scanId: number) {
  return request(`/api/scans/${scanId}`);
}

export async function listFarmerScans(farmerId: number, limit = 20) {
  return request(`/api/farmers/${farmerId}/scans?limit=${limit}`);
}

export async function addScanDiagnosis(scanId: number, payload: CreateDiagnosisInput) {
  return request(`/api/scans/${scanId}/diagnoses`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function addScanSymptom(scanId: number, payload: CreateSymptomInput) {
  return request(`/api/scans/${scanId}/symptoms`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

// In scanApi.ts - UPDATE the loginFarmer function:

export async function loginFarmer(payload: LoginInput) {
  // Remove '/api' prefix to match your backend route
  return request<LoginResponse>('/auth/login', {  // Changed from '/api/auth/login'
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function listFarmerChats(farmerId: number, limit = 20) {
  return request<{ sessions: ChatSessionResponse[] }>(`/api/farmers/${farmerId}/chats?limit=${limit}`);
}

export async function saveFarmerChatSession(farmerId: number, payload: SaveChatSessionInput) {
  return request<{ message: string; conversationId: string; count: number }>(`/api/farmers/${farmerId}/chats`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function listSystemCodeDetails(codeType: 'IncomeInput' | 'ExpenseInput' | 'MainCrop') {
  return request<{ items: SystemCodeDetailItem[] }>(`/api/system-code-details?codeType=${codeType}`);
}

export async function listFinancialEntries(farmerId: number, limit = 50) {
  return request<{ items: FinancialEntryItem[] }>(`/api/farmers/${farmerId}/financial-entries?limit=${limit}`);
}

export async function listActivityTypes() {
  return request<{ items: ActivityTypeItem[] }>('/api/activity-types');
}

export async function listCarbonActivities(farmerId: number, year?: number, month?: number) {
  const query = new URLSearchParams();

  if (typeof year === 'number') {
    query.set('year', `${year}`);
  }

  if (typeof month === 'number') {
    query.set('month', `${month}`);
  }

  const suffix = query.toString() ? `?${query.toString()}` : '';
  return request<{ items: CarbonActivityItem[] }>(`/api/farmers/${farmerId}/carbon-activities${suffix}`);
}

export async function createCarbonActivity(
  farmerId: number,
  payload: {
    activityTypeId: number;
    value: number;
    reportingYear: number;
    reportingMonth: number;
  },
) {
  return request<{ item: CarbonActivityItem }>(`/api/farmers/${farmerId}/carbon-activities`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function createFinancialEntry(
  farmerId: number,
  payload: {
    type: 'Income' | 'Expense';
    category: string;
    amount: number;
    entryDate?: string;
    notes?: string;
  },
) {
  return request<{ item: FinancialEntryItem }>(`/api/farmers/${farmerId}/financial-entries`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function listYieldEntries(farmerId: number, limit = 50) {
  return request<{ items: YieldEntryItem[] }>(`/api/farmers/${farmerId}/yields?limit=${limit}`);
}

export async function createYieldEntry(
  farmerId: number,
  payload: {
    mainCropId: number;
    yieldQuantityInKg: number;
    acreagePerCrop?: number;
    entryDate?: string;
  },
) {
  return request<{ item: YieldEntryItem }>(`/api/farmers/${farmerId}/yields`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function listCounties() {
  return request<{ items: CountyItem[] }>('/api/counties');
}

export async function listSubCounties(countyId: number) {
  return request<{ items: SubCountyItem[] }>(`/api/counties/${countyId}/subcounties`);
}

export async function getFarmerProfile(farmerId: number) {
  return request<{ item: FarmerProfileItem }>(`/api/farmers/${farmerId}/profile`);
}

export async function updateFarmerProfile(
  farmerId: number,
  payload: {
    firstName: string;
    middleName?: string | null;
    surname: string;
    phoneNumber?: string | null;
    sexId?: number | null;
    countyId: number;
    subcountyId: number;
  },
) {
  return request<{ message: string }>(`/api/farmers/${farmerId}/profile`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export async function changeFarmerPassword(
  farmerId: number,
  payload: {
    currentPassword: string;
    newPassword: string;
  },
) {
  return request<{ message: string }>(`/api/farmers/${farmerId}/change-password`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}
