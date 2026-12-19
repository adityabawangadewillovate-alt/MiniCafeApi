using Microsoft.EntityFrameworkCore;
using MiniCafe.Application.Interfaces;
using MiniCafe.Domain.Entities;

namespace MiniCafe.Infrastructure.Data;

public class AppDbContext : DbContext, IAppDbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
    {
    }

    public DbSet<MenuItem> MenuItems => Set<MenuItem>();
    public DbSet<CafeOrder> CafeOrders => Set<CafeOrder>();
    public DbSet<CafeOrderItem> CafeOrderItems => Set<CafeOrderItem>();
    public DbSet<AppUser> AppUsers => Set<AppUser>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<AppUser>(entity =>
        {
            entity.HasIndex(u => u.Email).IsUnique();
        });

        modelBuilder.Entity<MenuItem>(entity =>
        {
            entity.Property(m => m.Price).HasPrecision(10, 2);
        });

        modelBuilder.Entity<CafeOrder>(entity =>
        {
            entity.HasIndex(o => o.OrderNumber).IsUnique();
            entity.Property(o => o.TotalAmount).HasPrecision(10, 2);
        });

        modelBuilder.Entity<CafeOrderItem>(entity =>
        {
            entity.Property(i => i.UnitPrice).HasPrecision(10, 2);
            entity.Property(i => i.LineTotal).HasPrecision(10, 2);

            entity.HasOne(i => i.CafeOrder)
                .WithMany(o => o.Items)
                .HasForeignKey(i => i.CafeOrderId)
                .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(i => i.MenuItem)
                .WithMany()
                .HasForeignKey(i => i.MenuItemId)
                .OnDelete(DeleteBehavior.Restrict);
        });
    }
}
