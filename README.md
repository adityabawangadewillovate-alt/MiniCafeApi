# MiniCafe — Willovate-Style Full Stack

A learning-focused full-stack cafe management & POS app structured just like Willovate (`willovate-servises` + `willovate-resto-ui`).

## Folder Structure

### Backend (`backend/` — .NET 9 Clean Architecture)
- **`MiniCafe.Domain`** — Entities (`MenuItem`, `CafeOrder`, `CafeOrderItem`, `AppUser`) & Enums (`OrderStatus`, `UserRole`)
- **`MiniCafe.Application`** — DTOs, `ApiResponse<T>`, Interfaces (`IAppDbContext`, `IMenuItemService`, `IOrderService`, `IAuthService`), and Services
- **`MiniCafe.Infrastructure`** — EF Core `AppDbContext` (SQLite), Migrations, `DbSeeder`, `PasswordHasher`, `JwtTokenGenerator`
- **`MiniCafe.API`** — Controllers (`AuthController`, `MenuItemsController`, `OrdersController`), `ExceptionHandlingMiddleware`, `Program.cs`

### Frontend (`frontend/` — React 19 + TypeScript + Tailwind + React Query)
- **`src/api/`** — Typed Axios client (`axiosInstance.ts` with JWT interceptor) + `auth.api.ts`, `menu.api.ts`, `order.api.ts`
- **`src/contexts/`** — `AuthContext.tsx` (stores JWT + user role)
- **`src/pages/`** — `MenuPage.tsx`, `PosOrderPage.tsx`, `OrdersPage.tsx`, `LoginPage.tsx`

## Run Locally

### 1. Start the Backend (Terminal 1)
```powershell
cd backend\MiniCafe.API
dotnet run --urls http://localhost:5150
```

### 2. Start the Frontend (Terminal 2)
```powershell
cd frontend
npm run dev
```

Open **http://localhost:5173** in your browser.

## Seeded Demo Accounts
- **Admin** (can add/edit/delete menu items + place/manage orders): `admin@minicafe.local` / `Admin@123`
- **Staff** (can view menu + place/manage orders): `staff@minicafe.local` / `Staff@123`
