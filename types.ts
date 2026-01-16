
export interface MainCategory {
  id: string;
  name: string;
  icon?: string;
  active: boolean;
}

export interface SubCategory {
  id: string;
  categoryId: string;
  name: string;
  active: boolean;
}

export interface FilterTag {
  id: string;
  name: string;
  categoryId?: string;
  active: boolean;
  isSystem?: boolean;
}

export enum TransactionStatus {
  PENDING = 'PENDING',
  CLAIMED = 'CLAIMED',
  PENDING_VERIFICATION = 'PENDING_VERIFICATION',
  CONFIRMED = 'CONFIRMED',
  VERIFIED = 'VERIFIED',
  REJECTED = 'REJECTED'
}

export type MerchantStatus = 'Active' | 'Suspended' | 'Pending';

export interface Merchant {
  id: string;
  ownerUserId: string;
  name: string;
  code: string;
  categoryId: string;
  subCategoryId: string;
  filterTags: string[];
  phone: string;
  contactPerson: string;
  location?: string;
  isActive: boolean;
  status: MerchantStatus;
  description: string;
  imageUrl: string;
  staffPhoneNumbers?: string[];
  isPromoted?: boolean;
}

export interface Transaction {
  id: string;
  merchantId: string;
  merchantName: string;
  merchantCode: string;
  amount: number;
  customerUserId?: string;
  customerPhone: string;
  timestamp: Date;
  status: TransactionStatus;
  reference: string;
  source?: 'SMS' | 'Manual' | 'App';
  momoReference?: string;
  verifiedAt?: Date;
  receiptId?: string;
}

export interface User {
  id: string;
  role: 'Customer' | 'Merchant' | 'Staff' | 'Admin';
  phone: string;
  fullName: string;
  businessId?: string;
  favorites: string[];
  bookmarks: string[];
}
