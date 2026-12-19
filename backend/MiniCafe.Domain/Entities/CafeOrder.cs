using System.ComponentModel.DataAnnotations;
using MiniCafe.Domain.Enums;

namespace MiniCafe.Domain.Entities;

public class CafeOrder
{
    public int Id { get; set; }

    [Required]
    [StringLength(30)]
    public string OrderNumber { get; set; } = string.Empty;

    [Required]
    [StringLength(120)]
    public string CustomerName { get; set; } = string.Empty;

    [StringLength(20)]
    public string? TableNumber { get; set; }

    public OrderStatus Status { get; set; } = OrderStatus.Pending;

    public decimal TotalAmount { get; set; }

    public int? CreatedByUserId { get; set; }
    public AppUser? CreatedByUser { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public List<CafeOrderItem> Items { get; set; } = new();
}
