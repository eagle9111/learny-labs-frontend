export interface UserInboxItem {
  id: string;
  title: string;
  message: string;
  is_from_admin: boolean;
  is_read: boolean;
  created_at: string;
}

export interface UserInboxResponse {
  items: UserInboxItem[];
  total: number;
  unread_count: number;
}

export interface OrgLimitIncreaseRequest {
  requested_limit: number;
  message: string;
}
