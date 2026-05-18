using Microsoft.EntityFrameworkCore;

namespace WeatherAPI.DAOs;

public class SupplierDao : ISupplierDao
{
    private readonly AppDbContext _context;
    public SupplierDao(AppDbContext context) => _context = context;

    public async Task<IEnumerable<Supplier>> GetAllAsync()
        => await _context.Suppliers
            .Include(s => s.Products)
            .OrderBy(s => s.Name)
            .ToListAsync();

    public async Task<Supplier?> GetByIdAsync(int id)
        => await _context.Suppliers
            .Include(s => s.Products)
            .FirstOrDefaultAsync(s => s.Id == id);

    public async Task<bool> EmailExistsAsync(string email)
        => await _context.Suppliers.AnyAsync(s => s.Email == email);

    public async Task AddAsync(Supplier supplier)
        => await _context.Suppliers.AddAsync(supplier);

    public async Task SaveAsync()
        => await _context.SaveChangesAsync();

    public async Task<bool> DeleteAsync(int id)
    {
        var supplier = await _context.Suppliers.FindAsync(id);
        if (supplier is null) return false;
        _context.Suppliers.Remove(supplier);
        await _context.SaveChangesAsync();
        return true;
    }
}
