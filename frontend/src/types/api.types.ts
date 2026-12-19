export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export type UserRole = "Admin" | "Staff";

export interface UserDto {
  id: number;
  fullName: string;
  email: string;
  role: UserRole;
}

export interface AuthResponseDto {
  token: string;
  user: UserDto;
}

export interface MenuItemDto {
  id: number;
  name: string;
  description?: string | null;
  category: string;
  price: number;
  isAvailable: boolean;
  createdAt: string;
}

export interface UpsertMenuItemDto {
  name: string;
  description?: string;
  category: string;
  price: number;
  isAvailable: boolean;
}

export type OrderStatus =
  | "Pending"
  | "Preparing"
  | "Ready"
  | "Completed"
  | "Cancelled";

export interface OrderItemDto {
  menuItemId: number;
  menuItemName: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface OrderDto {
  id: number;
  orderNumber: string;
  customerName: string;
  tableNumber?: string | null;
  status: OrderStatus;
  totalAmount: number;
  createdAt: string;
  items: OrderItemDto[];
}

export interface CreateOrderDto {
  customerName: string;
  tableNumber?: string;
  items: { menuItemId: number; quantity: number }[];
}
