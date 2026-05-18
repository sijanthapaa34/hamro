using Microsoft.EntityFrameworkCore;

namespace WeatherAPI.DAOs;

public class OrderDao : IOrderDao
{
    private readonly AppDbContext _context;
    public OrderDao(AppDbContext context) => _context = context;

    public async Task<IEnumerable<Order>> GetAllAsync()
        => await _context.Orders
            .Include(o => o.OrderItems)
            .OrderByDescending(o => o.OrderDate)
            .ToListAsync();

    public async Task<Order?> GetByIdAsync(int id)
        => await _context.Orders.FindAsync(id);

    public async Task<Order?> GetWithDetailsAsync(int id)
        => await _context.Orders
            .Include(o => o.Customer)
            .Include(o => o.OrderItems).ThenInclude(oi => oi.Product)
            .FirstOrDefaultAsync(o => o.Id == id);

    public async Task<IEnumerable<Order>> GetAllWithDetailsAsync()
        => await _context.Orders
            .Include(o => o.Customer)
            .Include(o => o.OrderItems).ThenInclude(oi => oi.Product)
            .OrderByDescending(o => o.OrderDate)
            .ToListAsync();

    public async Task AddAsync(Order order)
        => await _context.Orders.AddAsync(order);

    public async Task SaveAsync()
        => await _context.SaveChangesAsync();

    public async Task<bool> DeleteAsync(int id)
    {
        var order = await _context.Orders.FindAsync(id);
        if (order is null) return false;
        _context.Orders.Remove(order);
        await _context.SaveChangesAsync();
        return true;
    }
}
