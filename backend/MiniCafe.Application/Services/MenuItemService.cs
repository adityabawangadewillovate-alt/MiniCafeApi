using Microsoft.EntityFrameworkCore;
using MiniCafe.Application.DTOs.Menu;
using MiniCafe.Application.Interfaces;
using MiniCafe.Domain.Entities;

namespace MiniCafe.Application.Services;

public class MenuItemService : IMenuItemService
{
    private readonly IAppDbContext _context;

    public MenuItemService(IAppDbContext context)
    {
        _context = context;
    }

    public async Task<List<MenuItemDto>> GetAllAsync(string? category, string? search, bool? availableOnly)
    {
        var query = _context.MenuItems.AsNoTracking().AsQueryable();

        if (!string.IsNullOrWhiteSpace(category))
        {
            var normalizedCategory = category.Trim().ToLower();
            query = query.Where(x => x.Category.ToLower() == normalizedCategory);
        }

        if (!string.IsNullOrWhiteSpace(search))
        {
            var term = search.Trim().ToLower();
            query = query.Where(x =>
                x.Name.ToLower().Contains(term) ||
                x.Category.ToLower().Contains(term) ||
                (x.Description != null && x.Description.ToLower().Contains(term)));
        }

        if (availableOnly == true)
        {
            query = query.Where(x => x.IsAvailable);
        }

        var items = await query
            .OrderBy(x => x.Category)
            .ThenBy(x => x.Name)
            .ToListAsync();

        return items.Select(MapToDto).ToList();
    }

    public async Task<MenuItemDto?> GetByIdAsync(int id)
    {
        var item = await _context.MenuItems.AsNoTracking().FirstOrDefaultAsync(x => x.Id == id);
        return item == null ? null : MapToDto(item);
    }

    public async Task<MenuItemDto> CreateAsync(CreateMenuItemDto dto)
    {
        var item = new MenuItem
        {
            Name = dto.Name.Trim(),
            Description = dto.Description?.Trim(),
            Category = dto.Category.Trim(),
            Price = dto.Price,
            IsAvailable = dto.IsAvailable,
            CreatedAt = DateTime.UtcNow
        };

        _context.MenuItems.Add(item);
        await _context.SaveChangesAsync();

        return MapToDto(item);
    }

    public async Task<MenuItemDto> UpdateAsync(int id, UpdateMenuItemDto dto)
    {
        var item = await _context.MenuItems.FindAsync(id)
            ?? throw new KeyNotFoundException($"Menu item {id} not found.");

        item.Name = dto.Name.Trim();
        item.Description = dto.Description?.Trim();
        item.Category = dto.Category.Trim();
        item.Price = dto.Price;
        item.IsAvailable = dto.IsAvailable;

        await _context.SaveChangesAsync();
        return MapToDto(item);
    }

    public async Task DeleteAsync(int id)
    {
        var item = await _context.MenuItems.FindAsync(id)
            ?? throw new KeyNotFoundException($"Menu item {id} not found.");

        _context.MenuItems.Remove(item);
        await _context.SaveChangesAsync();
    }

    private static MenuItemDto MapToDto(MenuItem item) =>
        new()
        {
            Id = item.Id,
            Name = item.Name,
            Description = item.Description,
            Category = item.Category,
            Price = item.Price,
            IsAvailable = item.IsAvailable,
            CreatedAt = item.CreatedAt
        };
}
