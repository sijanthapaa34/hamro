using Microsoft.EntityFrameworkCore;

namespace WeatherAPI.DAOs;

public class CustomerDao : ICustomerDao
{
    private readonly AppDbContext _context;

    public CustomerDao(AppDbContext context)
    {
        _context = context;
    }

    public async Task<IEnumerable<Customer>> GetAllAsync()
        => await _context.Customers.OrderByDescending(c => c.CreatedAt).ToListAsync();

    public async Task<Customer?> GetByIdAsync(int id)
        => await _context.Customers.FindAsync(id);

    public async Task<Customer?> GetDetailAsync(int id)
        => await _context.Customers
            .Include(c => c.Vehicles)
            .Include(c => c.Orders).ThenInclude(o => o.OrderItems)
            .FirstOrDefaultAsync(c => c.Id == id);

    public async Task<IEnumerable<Order>> GetOrdersAsync(int customerId)
        => await _context.Orders
            .Where(o => o.CustomerId == customerId)
            .Include(o => o.OrderItems).ThenInclude(oi => oi.Product)
            .ToListAsync();

    public async Task<int> CountAsync()
        => await _context.Customers.CountAsync();

    public async Task AddAsync(Customer customer)
        => await _context.Customers.AddAsync(customer);

    public async Task SaveAsync()
        => await _context.SaveChangesAsync();

    public async Task<bool> DeleteAsync(int id)
    {
        var customer = await _context.Customers.FindAsync(id);
        if (customer is null) return false;
        _context.Customers.Remove(customer);
        await _context.SaveChangesAsync();
        return true;
    }
}
