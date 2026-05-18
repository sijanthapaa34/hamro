using Microsoft.EntityFrameworkCore;

namespace WeatherAPI.DAOs;

public class ReviewDao : IReviewDao
{
    private readonly AppDbContext _context;
    public ReviewDao(AppDbContext context) => _context = context;

    public async Task<IEnumerable<Review>> GetAllAsync()
        => await _context.Reviews
            .Include(r => r.Customer)
            .OrderByDescending(r => r.CreatedAt)
            .ToListAsync();

    public async Task<IEnumerable<Review>> GetByCustomerAsync(int customerId)
        => await _context.Reviews
            .Where(r => r.CustomerId == customerId)
            .Include(r => r.Customer)
            .OrderByDescending(r => r.CreatedAt)
            .ToListAsync();

    public async Task AddAsync(Review review)
        => await _context.Reviews.AddAsync(review);

    public async Task SaveAsync()
        => await _context.SaveChangesAsync();

    public async Task<bool> DeleteAsync(int id)
    {
        var review = await _context.Reviews.FindAsync(id);
        if (review is null) return false;
        _context.Reviews.Remove(review);
        await _context.SaveChangesAsync();
        return true;
    }
}
