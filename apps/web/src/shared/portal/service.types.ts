// Portal P3 — servicios (route_stops del cliente) y citas (appointments). Solo lectura + acciones de cita.
export interface CustomerService {
  readonly id: string; readonly serviceType: string; readonly status: string; readonly completedAt: string | null;
  readonly scheduledTime: string; readonly amount: number | null;
  readonly pendingCollection: boolean; readonly paymentMethod: string | null; readonly vehicle: string | null;
  readonly paidViaStripe: boolean;
  readonly notes: string; readonly address: string;
  readonly evidenceBefore: readonly string[]; readonly evidenceAfter: readonly string[];
}

export interface CustomerAppointment {
  readonly id: string; readonly title: string; readonly startsAt: string; readonly endsAt: string;
  readonly status: string; readonly meetingLink: string;
}
