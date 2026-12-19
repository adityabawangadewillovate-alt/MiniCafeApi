using MiniCafe.Application.DTOs.Auth;
using MiniCafe.Application.DTOs.Menu;
using MiniCafe.Application.DTOs.Orders;

namespace MiniCafe.Application.Interfaces;

public interface IAuthService
{
    Task<AuthResponseDto> RegisterAsync(RegisterDto dto);
    Task<AuthResponseDto> LoginAsync(LoginDto dto);
}

public interface IMenuItemService
{
    Task<List<MenuItemDto>> GetAllAsync(string? category, string? search, bool? availableOnly);
    Task<MenuItemDto?> GetByIdAsync(int id);
    Task<MenuItemDto> CreateAsync(CreateMenuItemDto dto);
    Task<MenuItemDto> UpdateAsync(int id, UpdateMenuItemDto dto);
    Task DeleteAsync(int id);
}

public interface IOrderService
{
    Task<List<OrderDto>> GetAllAsync(string? status);
    Task<OrderDto?> GetByIdAsync(int id);
    Task<OrderDto> CreateAsync(CreateOrderDto dto, int? userId);
    Task<OrderDto> UpdateStatusAsync(int id, UpdateOrderStatusDto dto);
}
