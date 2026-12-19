using Microsoft.EntityFrameworkCore;
using MiniCafe.Domain.Entities;

namespace MiniCafe.Application.Interfaces;

public interface IAppDbContext
{
    DbSet<MenuItem> MenuItems { get; }
    DbSet<CafeOrder> CafeOrders { get; }
    DbSet<CafeOrderItem> CafeOrderItems { get; }
    DbSet<AppUser> AppUsers { get; }

    Task<int> SaveChangesAsync(CancellationToken cancellationToken = default);
}
