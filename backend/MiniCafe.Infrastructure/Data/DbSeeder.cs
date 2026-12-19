using Microsoft.EntityFrameworkCore;
using MiniCafe.Application.Interfaces;
using MiniCafe.Domain.Entities;
using MiniCafe.Domain.Enums;

namespace MiniCafe.Infrastructure.Data;

public static class DbSeeder
{
    public static async Task SeedAsync(AppDbContext context, IPasswordHasher passwordHasher)
    {
        await context.Database.EnsureCreatedAsync();

        if (!await context.AppUsers.AnyAsync())
        {
            context.AppUsers.AddRange(
                new AppUser
                {
                    FullName = "Cafe Admin",
                    Email = "admin@minicafe.local",
                    PasswordHash = passwordHasher.Hash("Admin@123"),
                    Role = UserRole.Admin
                },
                new AppUser
                {
                    FullName = "Cafe Staff",
                    Email = "staff@minicafe.local",
                    PasswordHash = passwordHasher.Hash("Staff@123"),
                    Role = UserRole.Staff
                }
            );
        }

        if (!await context.MenuItems.AnyAsync())
        {
            context.MenuItems.AddRange(
                new MenuItem { Name = "Masala Chai", Description = "Freshly brewed spiced Indian tea", Category = "Beverage", Price = 40, IsAvailable = true },
                new MenuItem { Name = "Cold Coffee", Description = "Chilled espresso blended with milk & ice cream", Category = "Beverage", Price = 120, IsAvailable = true },
                new MenuItem { Name = "Cappuccino", Description = "Classic espresso with steamed milk foam", Category = "Beverage", Price = 140, IsAvailable = true },
                new MenuItem { Name = "Grilled Veg Sandwich", Description = "Cheese, bell peppers, and mint chutney", Category = "Snacks", Price = 110, IsAvailable = true },
                new MenuItem { Name = "Paneer Tikka Wrap", Description = "Smoky paneer wrapped in warm flatbread", Category = "Mains", Price = 180, IsAvailable = true },
                new MenuItem { Name = "Chocolate Brownie", Description = "Warm fudge brownie with walnuts", Category = "Dessert", Price = 95, IsAvailable = true }
            );
        }

        await context.SaveChangesAsync();
    }
}
