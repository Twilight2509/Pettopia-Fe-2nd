'use client';

import { useEffect, useState } from 'react';
import { Modal, Spinner } from '@/components/ui';
import {
  getShiftsByClinic,
  rescheduleAppointment,
  type AppointmentDetail,
  type Shift,
} from '@/services/petcare/petService';
import { getErrorMessage } from '@/services/apiClient';
import { SHIFT_LABELS } from '../_constants';
import { todayInputValue } from '../_utils';

interface RescheduleModalProps {
  open: boolean;
  appointment: AppointmentDetail;
  onClose: () => void;
  onRescheduled: (updated: AppointmentDetail) => void;
}

export default function RescheduleModal({ open, appointment, onClose, onRescheduled }: RescheduleModalProps) {
  const clinicId: string | undefined = appointment.clinic_id || appointment.clinic_info?.id;
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [loadingShifts, setLoadingShifts] = useState(false);
  const [date, setDate] = useState('');
  const [shiftId, setShiftId] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open || !clinicId) return;
    let cancelled = false;
    setLoadingShifts(true);
    setError(null);
    getShiftsByClinic(clinicId)
      .then((data) => !cancelled && setShifts(data))
      .catch(() => !cancelled && setError('Không tải được danh sách ca khám'))
      .finally(() => !cancelled && setLoadingShifts(false));
    return () => {
      cancelled = true;
    };
  }, [open, clinicId]);

  const handleSubmit = async () => {
    if (!date || !shiftId) {
      setError('Vui lòng chọn ngày và ca khám mới');
      return;
    }
    try {
      setSubmitting(true);
      setError(null);
      const updated = await rescheduleAppointment(appointment.id, { date, shift_id: shiftId });
      onRescheduled(updated);
    } catch (err) {
      setError(getErrorMessage(err, 'Không thể đổi lịch hẹn'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="md"
      title="Đổi lịch hẹn"
      footer={
        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-gray-100 text-gray-700 hover:bg-gray-200"
          >
            Đóng
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={submitting}
            className="px-4 py-2 rounded-lg bg-teal-600 text-white hover:bg-teal-700 disabled:opacity-60 flex items-center gap-2"
          >
            {submitting && <Spinner size="sm" />}
            Xác nhận đổi lịch
          </button>
        </div>
      }
    >
      <div className="space-y-4">
        <p className="text-sm text-gray-600">
          Sau khi đổi, lịch hẹn sẽ chờ phòng khám xác nhận lại.
        </p>
        <label className="block">
          <span className="text-sm font-medium text-gray-700">Ngày mới</span>
          <input
            type="date"
            min={todayInputValue()}
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2"
          />
        </label>
        <label className="block">
          <span className="text-sm font-medium text-gray-700">Ca khám</span>
          {loadingShifts ? (
            <div className="py-2"><Spinner size="sm" /></div>
          ) : (
            <select
              value={shiftId}
              onChange={(e) => setShiftId(e.target.value)}
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2"
            >
              <option value="">-- Chọn ca --</option>
              {shifts.map((s) => (
                <option key={s.id} value={s.id}>
                  {SHIFT_LABELS[s.shift] ?? s.shift} ({s.start_time} - {s.end_time})
                </option>
              ))}
            </select>
          )}
        </label>
        {error && <p className="text-sm text-red-600">{error}</p>}
      </div>
    </Modal>
  );
}
