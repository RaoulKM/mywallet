export type Locale = "en" | "fr";

export interface User {
  id: string;
  first_name: string;
  last_name: string;
  full_name: string;
  phone: string;
  email: string | null;
  birth_date: string | null;
  id_document_type: string | null;
  avatar_url: string | null;
  status: string;
  locale: Locale | null;
  sensitive_ops_locked_until: string | null;
  created_at: string;
}

export type SavingsType = "libre" | "bloquee";
export type OpStatus = "pending" | "successful" | "failed" | "expired";
export type TransferStatus = "pending" | "collected" | "disbursing" | "successful" | "failed" | "expired" | "refund_pending" | "refunded" | "refund_failed";

export interface SavingsTransaction {
  reference: string;
  type: "deposit" | "withdrawal";
  amount: number;
  fee: number;
  currency: string;
  msisdn: string;
  status: OpStatus;
  status_label?: string;
  is_auto: boolean;
  balance_after: number | null;
  failure_reason: string | null;
  failure_message?: string | null;
  created_at: string;
  completed_at: string | null;
}

export interface SavingsAccount {
  id: string;
  name: string;
  type: SavingsType;
  type_label?: string;
  balance: number;
  currency: string;
  goal_amount: number | null;
  progress_percent: number | null;
  unlock_date: string | null;
  is_locked: boolean;
  can_withdraw: boolean;
  auto_deposit: { enabled: boolean; amount: number | null; day: number | null; next_on: string | null };
  status: "active" | "closed";
  created_at: string;
  transactions?: SavingsTransaction[];
}

export interface Transfer {
  reference: string;
  recipient_phone: string;
  recipient_name: string | null;
  sender_phone: string;
  amount: number;
  fee: number;
  total: number;
  currency: string;
  note: string | null;
  status: TransferStatus;
  status_label?: string;
  disbursement_attempts: number;
  failure_reason: string | null;
  failure_message?: string | null;
  created_at: string;
  collected_at: string | null;
  completed_at: string | null;
  refunds?: { reference: string; amount: number; status: string; attempts: number; completed_at: string | null }[];
}

export interface TransferPreview {
  recipient_phone: string;
  recipient_name: string | null;
  is_mywallet_user: boolean;
  amount: number;
  fee: number;
  total: number;
  currency: string;
}

export type HistoryType = "deposit" | "withdrawal" | "transfer_out" | "transfer_in";

export interface HistoryItem {
  reference: string;
  type: HistoryType;
  label: string;
  amount: number;
  direction: "in" | "out";
  fee: number;
  currency: string;
  status: TransferStatus | OpStatus;
  status_label?: string;
  created_at: string;
  completed_at: string | null;
}

export interface HomeData {
  user: User;
  savings_total: number;
  currency: string;
  savings: SavingsAccount[];
  pending_operations: number;
  unread_notifications?: number;
  recent: HistoryItem[];
}

export interface Session {
  id: number;
  name: string;
  last_used_at: string | null;
  created_at: string;
  current: boolean;
}

export const FINAL_TRANSFER: TransferStatus[] = ["successful", "failed", "expired", "refunded", "refund_failed"];

export interface RecipientLookup {
  phone: string;
  momo_status: "found" | "not_found" | "unavailable";
  momo_name: string | null;
  mywallet_name: string | null;
  is_mywallet_user: boolean;
  name: string | null;
}

export interface RecentRecipient {
  phone: string;
  name: string | null;
  last_sent_at: string;
}

export type NotificationCategory = "operations" | "savings" | "security";

export interface AppNotification {
  id: number;
  type: string;
  category: NotificationCategory;
  icon: "check" | "download" | "x" | "refresh" | "alert" | "upload" | "unlock" | "target" | "shield" | "fingerprint" | "key" | "bell";
  tone: "success" | "danger" | "info" | "warning" | "lime";
  title: string;
  body: string;
  reference: string | null;
  params: Record<string, unknown> | null;
  read: boolean;
  read_at: string | null;
  created_at: string;
}

export interface NotificationPage {
  data: AppNotification[];
  meta: { current_page: number; last_page: number; total: number };
  unread_count: number;
}
