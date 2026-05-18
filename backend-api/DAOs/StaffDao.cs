using Microsoft.EntityFrameworkCore;

namespace WeatherAPI.DAOs;

public class StaffDao : IStaffDao
{
    private readonly AppDbContext _context;
    public StaffDao(AppDbContext context) => _context = context;

    public async Task<IEnumerable<Staff>> GetAllAsync()
        => await _context.Staff.OrderByDescending(s => s.CreatedAt).ToListAsync();

    public async Task<Staff?> GetByIdAsync(int id)
        => await _context.Staff.FindAsync(id);

    public async Task<bool> EmailExistsAsync(string email)
        => await _context.Staff.AnyAsync(s => s.Email == email);

    public async Task AddAsync(Staff staff)
        => await _context.Staff.AddAsync(staff);

    public async Task SaveAsync()
        => await _context.SaveChangesAsync();

    public async Task<bool> DeleteAsync(int id)
    {
        var staff = await _context.Staff.FindAsync(id);
        if (staff is null) return false;
        _context.Staff.Remove(staff);
        await _context.SaveChangesAsync();
        return true;
    }
}
