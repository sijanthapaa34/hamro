using Microsoft.EntityFrameworkCore;

namespace WeatherAPI.DAOs;

public class PartRequestDao : IPartRequestDao
{
    private readonly AppDbContext _context;
    public PartRequestDao(AppDbContext context) => _context = context;

    public async Task<IEnumerable<PartRequest>> GetAllAsync()
        => await _context.PartRequests
            .Include(pr => pr.Customer)
            .Include(pr => pr.Vehicle)
            .OrderByDescending(pr => pr.CreatedAt)
            .ToListAsync();

    public async Task<PartRequest?> GetByIdAsync(int id)
        => await _context.PartRequests
            .Include(pr => pr.Customer)
            .Include(pr => pr.Vehicle)
            .FirstOrDefaultAsync(pr => pr.Id == id);

    public async Task<IEnumerable<PartRequest>> GetByCustomerAsync(int customerId)
        => await _context.PartRequests
            .Where(pr => pr.CustomerId == customerId)
            .Include(pr => pr.Vehicle)
            .OrderByDescending(pr => pr.CreatedAt)
            .ToListAsync();

    public async Task AddAsync(PartRequest partRequest)
        => await _context.PartRequests.AddAsync(partRequest);

    public async Task SaveAsync()
        => await _context.SaveChangesAsync();

    public async Task<bool> DeleteAsync(int id)
    {
        var pr = await _context.PartRequests.FindAsync(id);
        if (pr is null) return false;
        _context.PartRequests.Remove(pr);
        await _context.SaveChangesAsync();
        return true;
    }
}
