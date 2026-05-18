using WeatherAPI.DTOs;

namespace WeatherAPI.Services;

public interface IVehicleService
{
    Task<IEnumerable<VehicleDto>> GetAllAsync();
    Task<VehicleDto?> GetByIdAsync(int id);
    Task<IEnumerable<VehicleDto>> GetByCustomerAsync(int customerId);
    Task<IEnumerable<object>> SearchAsync(string query);
    Task<VehicleDto> CreateAsync(CreateVehicleDto dto);
    Task<bool> UpdateAsync(int id, UpdateVehicleDto dto);
    Task<bool> DeleteAsync(int id);
}
