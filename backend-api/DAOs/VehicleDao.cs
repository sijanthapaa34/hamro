using Microsoft.EntityFrameworkCore;

namespace WeatherAPI.DAOs;

public class VehicleDao : IVehicleDao
{
    private readonly AppDbContext _context;

    public VehicleDao(AppDbContext context)
    {
        _context = context;
    }

    public async Task<IEnumerable<Vehicle>> GetAllAsync()
        => await _context.Vehicles.ToListAsync();

    public async Task<Vehicle?> GetByIdAsync(int id)
        => await _context.Vehicles.FindAsync(id);

    public async Task<IEnumerable<Vehicle>> GetByCustomerAsync(int customerId)
        => await _context.Vehicles
            .Where(v => v.CustomerId == customerId)
            .ToListAsync();

    public async Task<IEnumerable<object>> SearchAsync(string query)
        => await _context.Vehicles
            .Where(v => v.VehicleNumber.Contains(query))
            .Include(v => v.Customer)
            .Select(v => (object)new
            {
                v.Id,
                v.VehicleNumber,
                v.Make,
                v.Model,
                v.Year,
                v.Color,
                v.CustomerId,
                CustomerName = v.Customer.FirstName + " " + v.Customer.LastName
            })
            .ToListAsync();

    public async Task AddAsync(Vehicle vehicle)
        => await _context.Vehicles.AddAsync(vehicle);

    public async Task SaveAsync()
        => await _context.SaveChangesAsync();

    public async Task<bool> DeleteAsync(int id)
    {
        var vehicle = await _context.Vehicles.FindAsync(id);
        if (vehicle is null) return false;
        _context.Vehicles.Remove(vehicle);
        await _context.SaveChangesAsync();
        return true;
    }
}
