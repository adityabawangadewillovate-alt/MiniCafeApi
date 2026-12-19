using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MiniCafe.Application.DTOs.Common;
using MiniCafe.Application.DTOs.Orders;
using MiniCafe.Application.Interfaces;

namespace MiniCafe.API.Controllers;

[ApiController]
[Route("api/orders")]
[Authorize]
public class OrdersController : ControllerBase
{
    private readonly IOrderService _orderService;

    public OrdersController(IOrderService orderService)
    {
        _orderService = orderService;
    }

    [HttpGet]
    public async Task<ActionResult<ApiResponse<List<OrderDto>>>> GetAll([FromQuery] string? status)
    {
        var orders = await _orderService.GetAllAsync(status);
        return Ok(ApiResponse<List<OrderDto>>.Ok(orders));
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<ApiResponse<OrderDto>>> GetById(int id)
    {
        var order = await _orderService.GetByIdAsync(id);
        if (order == null)
        {
            return NotFound(ApiResponse<OrderDto>.Fail($"Order {id} not found."));
        }

        return Ok(ApiResponse<OrderDto>.Ok(order));
    }

    [HttpPost]
    public async Task<ActionResult<ApiResponse<OrderDto>>> Create([FromBody] CreateOrderDto dto)
    {
        var userIdClaim = User.FindFirstValue(ClaimTypes.NameIdentifier);
        int? userId = int.TryParse(userIdClaim, out var parsed) ? parsed : null;

        var created = await _orderService.CreateAsync(dto, userId);
        return CreatedAtAction(
            nameof(GetById),
            new { id = created.Id },
            ApiResponse<OrderDto>.Ok(created, "Order placed")
        );
    }

    [HttpPatch("{id}/status")]
    public async Task<ActionResult<ApiResponse<OrderDto>>> UpdateStatus(
        int id,
        [FromBody] UpdateOrderStatusDto dto)
    {
        var updated = await _orderService.UpdateStatusAsync(id, dto);
        return Ok(ApiResponse<OrderDto>.Ok(updated, "Order status updated"));
    }
}
