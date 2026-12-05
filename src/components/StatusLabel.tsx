import { AlertCircle, CheckCircle2, Clock, Truck, XCircle } from 'lucide-react';
import type { OrderStatus, PaymentStatus, ReturnStatus, TicketStatus } from '../types/store';

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const config: Record<
    OrderStatus,
    { label: string; badgeClass: string; Icon: typeof Clock }
  > = {
    placed: {
      label: 'Placed',
      badgeClass: 'bg-[#fff3db] text-[#946a27]',
      Icon: Clock,
    },
    confirmed: {
      label: 'Confirmed',
      badgeClass: 'bg-[#e9f2e8] text-[#47724a]',
      Icon: CheckCircle2,
    },
    packed: {
      label: 'Packed',
      badgeClass: 'bg-[#fff3db] text-[#946a27]',
      Icon: Clock,
    },
    dispatched: {
      label: 'Dispatched',
      badgeClass: 'bg-[#e8f0f5] text-[#285673]',
      Icon: Truck,
    },
    delivered: {
      label: 'Delivered',
      badgeClass: 'bg-[#e9f2e8] text-[#47724a]',
      Icon: CheckCircle2,
    },
    cancelled: {
      label: 'Cancelled',
      badgeClass: 'bg-[#f9e9e7] text-[#a64b42]',
      Icon: XCircle,
    },
  };
  const { label, badgeClass, Icon } = config[status];
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${badgeClass}`}
    >
      <Icon className="w-3 h-3 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  const config: Record<
    PaymentStatus,
    { label: string; badgeClass: string; Icon: typeof Clock }
  > = {
    pending_verification: {
      label: 'M-Pesa Pending Verification',
      badgeClass: 'bg-[#fff3db] text-[#946a27]',
      Icon: Clock,
    },
    awaiting_delivery: {
      label: 'COD · Pay on Delivery',
      badgeClass: 'bg-[#f1eee8] text-[#5c554e]',
      Icon: Clock,
    },
    paid: {
      label: 'Verified Paid',
      badgeClass: 'bg-[#e9f2e8] text-[#47724a]',
      Icon: CheckCircle2,
    },
    verification_failed: {
      label: 'Verification Unmatched',
      badgeClass: 'bg-[#f9e9e7] text-[#a64b42]',
      Icon: AlertCircle,
    },
    refunded: {
      label: 'Refunded (Demo)',
      badgeClass: 'bg-[#f1eee8] text-[#5c554e]',
      Icon: CheckCircle2,
    },
  };
  const { label, badgeClass, Icon } = config[status];
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${badgeClass}`}
    >
      <Icon className="w-3 h-3 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}

export function ReturnStatusBadge({ status }: { status: ReturnStatus }) {
  const labels: Record<ReturnStatus, { label: string; badgeClass: string }> = {
    requested: { label: 'Requested', badgeClass: 'bg-[#fff3db] text-[#946a27]' },
    approved: { label: 'Approved', badgeClass: 'bg-[#e9f2e8] text-[#47724a]' },
    received: { label: 'Item Received', badgeClass: 'bg-[#e8f0f5] text-[#285673]' },
    refunded: { label: 'Refunded (Demo)', badgeClass: 'bg-[#e9f2e8] text-[#47724a]' },
    rejected: { label: 'Declined', badgeClass: 'bg-[#f9e9e7] text-[#a64b42]' },
  };
  const item = labels[status];
  return (
    <span className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${item.badgeClass}`}>
      {item.label}
    </span>
  );
}

export function TicketStatusBadge({ status }: { status: TicketStatus }) {
  const labels: Record<TicketStatus, { label: string; badgeClass: string }> = {
    open: { label: 'Open', badgeClass: 'bg-[#fff3db] text-[#946a27]' },
    in_progress: { label: 'In Review', badgeClass: 'bg-[#e8f0f5] text-[#285673]' },
    resolved: { label: 'Resolved', badgeClass: 'bg-[#e9f2e8] text-[#47724a]' },
  };
  const item = labels[status];
  return (
    <span className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${item.badgeClass}`}>
      {item.label}
    </span>
  );
}
