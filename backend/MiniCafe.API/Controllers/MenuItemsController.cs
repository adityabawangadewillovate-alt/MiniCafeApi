using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MiniCafe.Application.DTOs.Common;
using MiniCafe.Application.DTOs.Menu;
using MiniCafe.Application.Interfaces;

namespace MiniCafe.API.Controllers;

[ApiController]
[Route("api/menu-items")]
public class MenuItemsController : ControllerBase
{
    private readonly IMenuItemService _menuItemService;

    public MenuItemsController(IMenuItemService menuItemService)
    {
        _menuItemService = menuItemService;
    }

    [HttpGet]
    [AllowAnonymous]
    public async Task<ActionResult<ApiResponse<List<MenuItemDto>>>> GetAll(
        [FromQuery] string? category,
        [FromQuery] string? search,
        [FromQuery] bool? availableOnly)
    {
        var items = await _menuItemService.GetAllAsync(category, search, availableOnly);
        return Ok(ApiResponse<List<MenuItemDto>>.Ok(items));
    }

    [HttpGet("{id}")]
    [AllowAnonymous]
    public async Task<ActionResult<ApiResponse<MenuItemDto>>> GetById(int id)
    {
        var item = await _menuItemService.GetByIdAsync(id);
        if (item == null)
        {
            return NotFound(ApiResponse<MenuItemDto>.Fail($"Menu item {id} not found."));
        }

        return Ok(ApiResponse<MenuItemDto>.Ok(item));
    }

    [HttpPost]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<ApiResponse<MenuItemDto>>> Create([FromBody] CreateMenuItemDto dto)
    {
        var created = await _menuItemService.CreateAsync(dto);
        return CreatedAtAction(
            nameof(GetById),
            new { id = created.Id },
            ApiResponse<MenuItemDto>.Ok(created, "Menu item created")
        );
    }

    [HttpPut("{id}")]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<ApiResponse<MenuItemDto>>> Update(int id, [FromBody] UpdateMenuItemDto dto)
    {
        var updated = await _menuItemService.UpdateAsync(id, dto);
        return Ok(ApiResponse<MenuItemDto>.Ok(updated, "Menu item updated"));
    }

    [HttpDelete("{id}")]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<ApiResponse<object>>> Delete(int id)
    {
        await _menuItemService.DeleteAsync(id);
        return Ok(ApiResponse<object>.Ok(new { id }, "Menu item deleted"));
    }
}
