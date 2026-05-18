using Microsoft.EntityFrameworkCore;
using WeatherAPI.DAOs;
using WeatherAPI.DTOs;
using WeatherAPI.Mappers;

namespace WeatherAPI.Services;

public class PartRequestService : IPartRequestService
{
    private readonly IPartRequestDao _dao;
    private readonly AppDbContext _context;

    public PartRequestService(IPartRequestDao dao, AppDbContext context)
    {
        _dao = dao;
        _context = context;
    }

    public async Task<IEnumerable<PartRequestDto>> GetAllAsync()
    {
        var requests = await _dao.GetAllAsync();
        return requests.Select(PartRequestMapper.ToDto);
    }

    public async Task<PartRequestDto?> GetByIdAsync(int id)
    {
        var pr = await _dao.GetByIdAsync(id);
        return pr is null ? null : PartRequestMapper.ToDto(pr);
    }

    public async Task<IEnumerable<PartRequestDto>> GetByCustomerAsync(int customerId)
    {
        var requests = await _dao.GetByCustomerAsync(customerId);
        return requests.Select(PartRequestMapper.ToDto);
    }

    public async Task<PartRequestDto> CreateAsync(CreatePartRequestDto dto)
    {
        // FIX C9: Validate customer exists
        var customerExists = await _context.Customers.AnyAsync(c => c.Id == dto.CustomerId);
        if (!customerExists)
            throw new InvalidOperationException("Customer not found.");

        Vehicle? vehicle = null;
        if (dto.VehicleId.HasValue)
            vehicle = await _context.Vehicles.FindAsync(dto.VehicleId.Value);

        var pr = PartRequestMapper.ToEntity(dto, vehicle);
        await _dao.AddAsync(pr);
        await _dao.SaveAsync();
        return PartRequestMapper.ToDto(pr);
    }

    public async Task<bool> UpdateStatusAsync(int id, UpdatePartRequestStatusDto dto)
    {
        var pr = await _dao.GetByIdAsync(id);
        if (pr is null) return false;
        pr.Status = dto.Status;
        await _dao.SaveAsync();
        return true;
    }

    public async Task<bool> DeleteAsync(int id)
        => await _dao.DeleteAsync(id);
}
