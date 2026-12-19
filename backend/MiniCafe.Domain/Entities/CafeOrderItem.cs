using System.ComponentModel.DataAnnotations;

namespace MiniCafe.Domain.Entities;

public class CafeOrderItem
{
    public int Id { get; set; }

    public int CafeOrderId { get; set; }
    public CafeOrder CafeOrder { get; set; } = null!;

    public int MenuItemId { get; set; }
    public MenuItem MenuItem { get; set; } = null!;

    [Required]
    [StringLength(120)]
    public string MenuItemNameSnapshot { get; set; } = string.Empty;

    public decimal UnitPrice { get; set; }

    [Range(1, 500)]
    public int Quantity { get; set; }

    public decimal LineTotal { get; set; }
}
