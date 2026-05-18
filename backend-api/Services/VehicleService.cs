using Microsoft.EntityFrameworkCore;
using WeatherAPI.DAOs;
using WeatherAPI.DTOs;
using WeatherAPI.Mappers;

namespace WeatherAPI.Services;

public class VehicleService : IVehicleService
{
    private readonly IVehicleDao _dao;
    private readonly AppDbContext _context;

    public VehicleService(IVehicleDao dao, AppDbContext context)
    {
        _dao = dao;
        _context = context;
    }

    public async Task<IEnumerable<VehicleDto>> GetAllAsync()
    {
        var vehicles = await _dao.GetAllAsync();
        return vehicles.Select(VehicleMapper.ToDto);
    }

    public async Task<VehicleDto?> GetByIdAsync(int id)
    {
        var vehicle = await _dao.GetByIdAsync(id);
        return vehicle is null ? null : VehicleMapper.ToDto(vehicle);
    }

    public async Task<IEnumerable<VehicleDto>> GetByCustomerAsync(int customerId)
    {
        var vehicles = await _dao.GetByCustomerAsync(customerId);
        return vehicles.Select(VehicleMapper.ToDto);
    }

    public async Task<IEnumerable<object>> SearchAsync(string query)
        => await _dao.SearchAsync(query);

    public async Task<VehicleDto> CreateAsync(CreateVehicleDto dto)
    {
        // FIX C15: Validate customer exists
        var customerExists = await _context.Customers.AnyAsync(c => c.Id == dto.CustomerId);
        if (!customerExists)
            throw new InvalidOperationException("Customer not found.");

        // FIX C14 (create side): Check vehicle number uniqueness
        var numberTaken = await _context.Vehicles.AnyAsync(v => v.VehicleNumber == dto.VehicleNumber);
        if (numberTaken)
            throw new InvalidOperationException($"Vehicle number '{dto.VehicleNumber}' is already registered.");

        var vehicle = VehicleMapper.ToEntity(dto);
        await _dao.AddAsync(vehicle);
        await _dao.SaveAsync();
        return VehicleMapper.ToDto(vehicle);
    }

    public async Task<bool> UpdateAsync(int id, UpdateVehicleDto dto)
    {
        var vehicle = await _dao.GetByIdAsync(id);
        if (vehicle is null) return false;

        // FIX C14: Check vehicle number uniqueness on update (exclude self)
        if (!string.Equals(vehicle.VehicleNumber, dto.VehicleNumber, StringComparison.OrdinalIgnoreCase))
        {
            var numberTaken = await _context.Vehicles
                .AnyAsync(v => v.VehicleNumber == dto.VehicleNumber && v.Id != id);
            if (numberTaken)
                throw new InvalidOperationException($"Vehicle number '{dto.VehicleNumber}' is already registered.");
        }

        VehicleMapper.ApplyUpdate(dto, vehicle);
        await _dao.SaveAsync();
        return true;
    }

    public async Task<bool> DeleteAsync(int id)
        => await _dao.DeleteAsync(id);
}
