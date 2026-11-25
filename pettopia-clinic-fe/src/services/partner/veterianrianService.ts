import { apiClient, requireAuthToken } from '@/services/apiClient';

const API_URL = '/partner/vet';
const PARTNER_API_URL = '/partner';
const HEALTHCARE_API_URL = '/healthcare';
const JSON_HEADERS = { 'Content-Type': 'application/json' };

export interface VeterinarianForm {
  _id: string;
  id: string;
  user_id: string;
  specialty: string;
  subSpecialties: string[];
  exp: number;
  bio: string;
  social_link: {
    facebook: string;
    linkedin: string;
  };
  certifications: {
    name: string;
    link?: string;
  }[];
  clinic_id: string[];
  license_number: string;
  license_image_url: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
  updatedAt: string;
  __v: number;
}

export interface VeterinarianFormResponse {
  message: string;
  data: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    items: VeterinarianForm[];
  };
}

export async function submitVeterinarianData(data: {
  specialty: string;
  subSpecialties: string[];
  exp: number;
  social_link: { facebook: string; linkedin: string };
  bio: string;
  certifications: { name: string; link?: string }[];
  license_number: string;
  license_image_url: string;
}) {
  requireAuthToken();

  try {
    const response = await apiClient.post(`${API_URL}/register`, data, { headers: JSON_HEADERS });
    return response.data;
  } catch (error) {
    throw new Error('Failed to submit veterinarian data');
  }
}

export async function getVeterinarianForms(page: number = 1, limit: number = 10): Promise<VeterinarianFormResponse> {
  requireAuthToken();

  try {
    const response = await apiClient.get<VeterinarianFormResponse>(`${API_URL}/form`, {
      params: { page, limit },
      headers: JSON_HEADERS,
    });
    return response.data;
  } catch (error: any) {
    if (error.response?.status === 404) {
      throw new Error('No veterinarian forms found');
    }
    throw new Error('Failed to fetch veterinarian forms');
  }
}

export async function updateVeterinarianFormStatus(
  formId: string,
  status: 'approved' | 'rejected' | 'pending',
  note?: string
) {
  requireAuthToken();

  try {
    const response = await apiClient.patch(
      `${API_URL}/status/form/${formId}`,
      { status, note },
      { headers: JSON_HEADERS }
    );
    return response.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || 'Failed to update status');
  }
}

// --- Clinic members (vets) ---
export interface VetMember {
  member_id: string;
  role: string;
  joined_at: string | null;
  specialty?: string;
  exp?: number;
  fullname?: string;
  email?: string;
  phone?: string;
  is_active?: boolean;
}

export interface ClinicMembersData {
  clinic_id: string;
  clinic_name: string;
  members: VetMember[];
  total_members: number;
}

export interface ClinicMembersResponse {
  status: string;
  message: string;
  data: ClinicMembersData;
}

/**
 * Lấy danh sách thành viên (veterinarians) của phòng khám
 * GET `${PARTNER_API_URL}/clinic/members/vets`
 */
export const getClinicVets = async () => {
  requireAuthToken();

  try {
    const response = await apiClient.get(`${PARTNER_API_URL}/clinic/members/vets`);
    return response.data as ClinicMembersResponse;
  } catch (error: any) {
    console.error('Lỗi khi lấy danh sách thành viên phòng khám (vets):', error?.response?.data || error?.message || error);
    throw error;
  }
};

/**
 * Xóa thành viên (veterinarian) khỏi phòng khám
 * DELETE `${PARTNER_API_URL}/clinic/members/:memberId`
 */
export const deleteClinicVet = async (memberId: string) => {
  requireAuthToken();

  try {
    const response = await apiClient.delete(`${PARTNER_API_URL}/clinic/members/${memberId}`);
    return response.data;
  } catch (error: any) {
    console.error(`Lỗi khi xóa thành viên phòng khám (vet ${memberId}):`, error?.response?.data || error?.message || error);
    throw error;
  }
};

// --- Vet detail ---
export interface VetCertification {
  name: string;
  link?: string;
}

export interface VetSocialLink {
  facebook?: string;
  linkedin?: string;
}

export interface VetDetail {
  id: string;
  is_active: boolean;
  specialty?: string;
  subSpecialties: string[];
  exp?: number;
  bio?: string;
  license_number?: string;
  license_image_url?: string;
  social_link?: VetSocialLink;
  certifications?: VetCertification[];
  clinic_id?: string[];
  clinic_roles?: string[];
  createdAt?: string;
  updatedAt?: string;
}

export interface VetDetailResponse {
  status: string;
  message: string;
  data: VetDetail;
}

/**
 * Lấy thông tin chi tiết bác sĩ (vet)
 * GET `${API_URL}/{vetId}`
 */
export const getVetDetail = async (vetId: string) => {
  requireAuthToken();

  try {
    const response = await apiClient.get(`${API_URL}/${vetId}`);
    return response.data as VetDetailResponse;
  } catch (error: any) {
    console.error(`Lỗi khi lấy chi tiết bác sĩ (vet ${vetId}):`, error?.response?.data || error?.message || error);
    throw error;
  }
};

// --- Vet Schedule/Appointments ---
export interface VetAppointment {
  _id: string;
  id: string;
  booking_group_id: string;
  user_id: string;
  pet_ids: string[];
  clinic_id: string;
  service_ids: string[];
  date: string;
  shift: 'Morning' | 'Afternoon' | 'Evening';
  status: 'Pending' | 'Confirmed' | 'Checked_In' | 'In_Progress' | 'Completed' | 'Cancelled';
  createdAt: string;
  updatedAt: string;
  vet_id: string;
  cancel_reason?: string;
}

export interface VetAppointmentsResponse {
  status: string;
  message: string;
  data: VetAppointment[];
}

/**
 * Lấy danh sách lịch hẹn được phân công cho bác sĩ thú y
 * GET `${HEALTHCARE_API_URL}/appointments/vet/me?status={status}`
 */
export const getVetAppointments = async (status?: string): Promise<VetAppointmentsResponse> => {
  requireAuthToken();

  try {
    const url = status 
      ? `${HEALTHCARE_API_URL}/appointments/vet/me?status=${status}`
      : `${HEALTHCARE_API_URL}/appointments/vet/me`;
    
    const response = await apiClient.get<VetAppointmentsResponse>(url);
    return response.data;
  } catch (error: any) {
    console.error('Lỗi khi lấy danh sách lịch hẹn được phân công:', error?.response?.data || error?.message || error);
    throw error;
  }
};

/**
 * Lấy danh sách lịch hẹn được phân công cho bác sĩ thú y với phân trang
 * GET `${HEALTHCARE_API_URL}/appointments/vet/me?status={status}&page={page}&limit={limit}`
 */
export const getVetAppointmentsWithPagination = async (
  status?: string,
  page: number = 1,
  limit: number = 10
): Promise<VetAppointmentsResponse> => {
  requireAuthToken();

  try {
    const params = new URLSearchParams();
    if (status) params.append('status', status);
    params.append('page', page.toString());
    params.append('limit', limit.toString());

    const response = await apiClient.get<VetAppointmentsResponse>(
      `${HEALTHCARE_API_URL}/appointments/vet/me?${params.toString()}`
    );
    return response.data;
  } catch (error: any) {
    console.error('Lỗi khi lấy danh sách lịch hẹn được phân công:', error?.response?.data || error?.message || error);
    throw error;
  }
};

// --- Medical Records ---
export interface Medication {
  medication_name: string;
  dosage: string;
  instructions?: string;
}

export interface MedicalRecordPayload {
  pet_id: string;
  symptoms: string;
  diagnosis: string;
  notes?: string;
  follow_up_date?: string;
  follow_up_note?: string;
  medications?: Medication[];
}

export interface UpdateMedicalRecordPayload {
  symptoms?: string;
  diagnosis?: string;
  notes?: string;
  follow_up_date?: string;
  follow_up_note?: string;
  medications?: Medication[];
}

export interface MedicalRecordResponse {
  status: string;
  message: string;
  data?: any;
}

/**
 * Tạo hồ sơ bệnh án cho lịch hẹn
 * POST `${HEALTHCARE_API_URL}/appointments/{appointmentId}/medical-records`
 */
export const createMedicalRecord = async (
  appointmentId: string,
  payload: MedicalRecordPayload
): Promise<MedicalRecordResponse> => {
  requireAuthToken();

  try {
    const response = await apiClient.post(
      `${HEALTHCARE_API_URL}/appointments/${appointmentId}/medical-records`,
      payload,
      { headers: JSON_HEADERS }
    );
    return response.data as MedicalRecordResponse;
  } catch (error: any) {
    console.error(
      `Lỗi khi tạo hồ sơ bệnh án cho lịch hẹn (${appointmentId}):`,
      error?.response?.data || error?.message || error
    );
    throw error;
  }
};

/**
 * Cập nhật hồ sơ bệnh án cho lịch hẹn
 * PATCH `${HEALTHCARE_API_URL}/appointments/{appointmentId}/medical-record`
 */
export const updateMedicalRecord = async (
  appointmentId: string,
  payload: UpdateMedicalRecordPayload
): Promise<MedicalRecordResponse> => {
  requireAuthToken();

  try {
    const response = await apiClient.patch(
      `${HEALTHCARE_API_URL}/appointments/${appointmentId}/medical-record`,
      payload,
      { headers: JSON_HEADERS }
    );
    return response.data as MedicalRecordResponse;
  } catch (error: any) {
    console.error(
      `Lỗi khi cập nhật hồ sơ bệnh án cho lịch hẹn (${appointmentId}):`,
      error?.response?.data || error?.message || error
    );
    throw error;
  }
};

// --- Pet detail for vets (includes medical records) ---

const PET_API_V1_URL = '/pet';

export interface PetOwnerAddress {
  city?: string;
  district?: string;
  ward?: string;
}

export interface PetOwner {
  user_id: string;
  fullname: string;
  phone?: string;
  email?: string;
  address?: PetOwnerAddress;
}

export interface VetSideMedicalRecordDetail {
  _id: string;
  appointment_id: string;
  pet_id: string;
  symptoms: string;
  diagnosis: string;
  notes?: string;
  follow_up_date?: string | null;
  follow_up_note?: string;
  id: string;
  createdAt: string;
  updatedAt: string;
  __v: number;
}

export interface VetSideMedicationDetail {
  _id: string;
  medical_record_id: string;
  medication_name: string;
  dosage: string;
  instructions?: string;
  id: string;
  __v: number;
  createdAt: string;
  updatedAt: string;
}

export interface VetPetMedicalRecord {
  medicalRecord: VetSideMedicalRecordDetail;
  medications: VetSideMedicationDetail[];
}

export interface VetPetDetail {
  id: string;
  name: string;
  species: string;
  gender: string;
  breed: string;
  color: string;
  weight: number;
  dateOfBirth: string;
  owner: PetOwner;
  avatar_url?: string;
  medical_records?: VetPetMedicalRecord[];
}

/**
 * Lấy chi tiết thú cưng (pet) cho bác sĩ, bao gồm medical_records
 * GET `${PET_API_V1_URL}/{petId}`
 */
export const getVetPetDetail = async (petId: string): Promise<VetPetDetail> => {
  requireAuthToken();

  try {
    const url = `${PET_API_V1_URL}/${encodeURIComponent(petId)}`;
    const response = await apiClient.get(url);

    // API có thể trả về { data: {...} } hoặc trực tiếp object
    return (response.data?.data || response.data) as VetPetDetail;
  } catch (error: any) {
    console.error(
      `Lỗi khi lấy chi tiết thú cưng (pet ${petId}):`,
      error?.response?.data || error?.message || error
    );
    throw error;
  }
};

// --- Pet Medical Records ---
export interface PetMedicalRecordItem {
  medicalRecord: VetSideMedicalRecordDetail;
  medications: VetSideMedicationDetail[];
}

export interface PetMedicalRecordsResponse {
  status: string;
  message: string;
  data: PetMedicalRecordItem[];
}

/**
 * Lấy danh sách hồ sơ bệnh án của thú cưng
 * GET `${HEALTHCARE_API_URL}/pets/{petId}/medical-records`
 */
export const getPetMedicalRecords = async (petId: string): Promise<PetMedicalRecordsResponse> => {
  requireAuthToken();

  try {
    const response = await apiClient.get(`${HEALTHCARE_API_URL}/pets/${petId}/medical-records`);
    return response.data as PetMedicalRecordsResponse;
  } catch (error: any) {
    console.error(`Lỗi khi lấy hồ sơ bệnh án của thú cưng (${petId}):`, error?.response?.data || error?.message || error);
    throw error;
  }
};

// --- Vet Appointment Detail ---
export interface VetAppointmentUserInfo {
  fullname: string;
  phone_number: string;
  email?: string;
}

export interface VetAppointmentClinicInfo {
  _id?: string;
  id: string;
  clinic_name: string;
  email: {
    email_address: string;
    verified?: boolean;
  };
  phone: {
    phone_number: string;
    verified?: boolean;
  };
  license_number: string;
  address: {
    city: string;
    district: string;
    ward: string;
    detail: string;
  };
  representative?: {
    name?: string;
    email?: {
      email_address?: string;
    };
    phone?: {
      phone_number?: string;
    };
    identify_number?: string;
    responsible_licenses?: string[];
    license_issued_date?: string;
  };
  is_active?: boolean;
  member_ids?: string[];
  createdAt?: string;
  updatedAt?: string;
  user_account_id?: string;
  __v?: number;
  [key: string]: any;
}

export interface VetAppointmentServiceInfo {
  _id?: string;
  id: string;
  clinic_id?: string;
  name: string;
  description?: string;
  price: number;
  duration: number;
  is_active?: boolean;
  createdAt?: string;
  updatedAt?: string;
  __v?: number;
  [key: string]: any;
}

export interface VetAppointmentPetInfo {
  id: string;
  name: string;
  species: string;
  gender?: string;
  breed?: string;
  color?: string;
  weight?: number;
  dateOfBirth?: string;
  avatar_url?: string;
  owner?: PetOwner;
  medical_records?: string[]; // Array of medical record IDs
  [key: string]: any;
}

export interface VetAppointmentDetail {
  id: string;
  date: string;
  shift: 'Morning' | 'Afternoon' | 'Evening' | string;
  status: 'Pending_Confirmation' | 'Confirmed' | 'Checked_In' | 'In_Progress' | 'Completed' | 'Cancelled' | string;
  vet_id?: string;
  user_info?: VetAppointmentUserInfo;
  clinic_info?: VetAppointmentClinicInfo;
  service_infos?: VetAppointmentServiceInfo[];
  pet_infos?: VetAppointmentPetInfo[];
  createdAt?: string;
  updatedAt?: string;
  [key: string]: any;
}

export interface VetAppointmentDetailResponse {
  status: string;
  message: string;
  data: VetAppointmentDetail;
}

/**
 * Lấy chi tiết lịch hẹn cho bác sĩ thú y
 * GET `/api/v1/healthcare/appointments/{appointmentId}`
 */
export const getVetAppointmentDetail = async (
  appointmentId: string
): Promise<VetAppointmentDetailResponse> => {
  requireAuthToken();

  try {
    const url = `${HEALTHCARE_API_URL}/appointments/${encodeURIComponent(appointmentId)}`;
    const response = await apiClient.get<VetAppointmentDetailResponse>(url);
    return response.data;
  } catch (error: any) {
    console.error(
      `Lỗi khi lấy chi tiết lịch hẹn (appointment ${appointmentId}):`,
      error?.response?.data || error?.message || error
    );
    throw error;
  }
};

/**
 * Hoàn thành lịch hẹn
 * POST `${HEALTHCARE_API_URL}/appointments/{appointmentId}/complete`
 */
export const completeAppointment = async (appointmentId: string) => {
  requireAuthToken();

  try {
    const response = await apiClient.post(
      `${HEALTHCARE_API_URL}/appointments/${appointmentId}/complete`,
      {}
    );
    return response.data;
  } catch (error: any) {
    console.error(`Lỗi khi hoàn thành lịch hẹn (${appointmentId}):`, error?.response?.data || error?.message || error);
    throw error;
  }
};