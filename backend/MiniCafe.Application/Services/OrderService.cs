using Microsoft.EntityFrameworkCore;
using MiniCafe.Application.DTOs.Orders;
using MiniCafe.Application.Interfaces;
using MiniCafe.Domain.Entities;
using MiniCafe.Domain.Enums;

namespace MiniCafe.Application.Services;

public class OrderService : IOrderService
{
    private readonly IAppDbContext _context;

    public OrderService(IAppDbContext context)
    {
        _context = context;
    }

    public async Task<List<OrderDto>> GetAllAsync(string? status)
    {
        var query = _context.CafeOrders
            .AsNoTracking()
            .Include(o => o.Items)
            .AsQueryable();

        if (!string.IsNullOrWhiteSpace(status) && Enum.TryParse<OrderStatus>(status, true, out var parsedStatus))
        {
            query = query.Where(o => o.Status == parsedStatus);
        }

        var orders = await query
            .OrderByDescending(o => o.CreatedAt)
            .ToListAsync();

        return orders.Select(MapToDto).ToList();
    }

    public async Task<OrderDto?> GetByIdAsync(int id)
    {
        var order = await _context.CafeOrders
            .AsNoTracking()
            .Include(o => o.Items)
            .FirstOrDefaultAsync(o => o.Id == id);

        return order == null ? null : MapToDto(order);
    }

    public async Task<OrderDto> CreateAsync(CreateOrderDto dto, int? userId)
    {
        var requestedIds = dto.Items.Select(i => i.MenuItemId).Distinct().ToList();
        var menuItems = await _context.MenuItems
            .Where(m => requestedIds.Contains(m.Id))
            .ToDictionaryAsync(m => m.Id);

        var orderItems = new List<CafeOrderItem>();
        decimal total = 0;

        foreach (var line in dto.Items)
        {
            if (!menuItems.TryGetValue(line.MenuItemId, out var menuItem))
            {
                throw new KeyNotFoundException($"Menu item {line.MenuItemId} not found.");
            }

            if (!menuItem.IsAvailable)
            {
                throw new InvalidOperationException($"'{menuItem.Name}' is currently unavailable.");
            }

            var lineTotal = menuItem.Price * line.Quantity;
            total += lineTotal;

            orderItems.Add(new CafeOrderItem
            {
                MenuItemId = menuItem.Id,
                MenuItemNameSnapshot = menuItem.Name,
                UnitPrice = menuItem.Price,
                Quantity = line.Quantity,
                LineTotal = lineTotal
            });
        }

        var order = new CafeOrder
        {
            OrderNumber = $"ORD-{DateTime.UtcNow:HHmmss}-{Random.Shared.Next(100, 999)}",
            CustomerName = dto.CustomerName.Trim(),
            TableNumber = dto.TableNumber?.Trim(),
            Status = OrderStatus.Pending,
            TotalAmount = total,
            CreatedByUserId = userId,
            CreatedAt = DateTime.UtcNow,
            Items = orderItems
        };

        _context.CafeOrders.Add(order);
        await _context.SaveChangesAsync();

        return MapToDto(order);
    }

    public async Task<OrderDto> UpdateStatusAsync(int id, UpdateOrderStatusDto dto)
    {
        var order = await _context.CafeOrders
            .Include(o => o.Items)
            .FirstOrDefaultAsync(o => o.Id == id)
            ?? throw new KeyNotFoundException($"Order {id} not found.");

        order.Status = dto.Status;
        await _context.SaveChangesAsync();

        return MapToDto(order);
    }

    private static OrderDto MapToDto(CafeOrder order) =>
        new()
        {
            Id = order.Id,
            OrderNumber = order.OrderNumber,
            CustomerName = order.CustomerName,
            TableNumber = order.TableNumber,
            Status = order.Status.ToString(),
            TotalAmount = order.TotalAmount,
            CreatedAt = order.CreatedAt,
            Items = order.Items.Select(i => new OrderItemDto
            {
                MenuItemId = i.MenuItemId,
                MenuItemName = i.MenuItemNameSnapshot,
                UnitPrice = i.UnitPrice,
                Quantity = i.Quantity,
                LineTotal = i.LineTotal
            }).ToList()
        };
}
