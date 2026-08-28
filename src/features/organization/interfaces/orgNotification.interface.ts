export interface UserInboxItem {
  id: string;
  title: string;
  message: string;
  is_from_admin: boolean;
  created_at: string;
}

export interface UserInboxResponse {
  items: UserInboxItem[];
  total: number;
}

export interface OrgLimitIncreaseRequest {
  requested_limit: number;
  message: string;
}
