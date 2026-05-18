using WeatherAPI.DTOs;

namespace WeatherAPI.Services;

public interface IPartRequestService
{
    Task<IEnumerable<PartRequestDto>> GetAllAsync();
    Task<PartRequestDto?> GetByIdAsync(int id);
    Task<IEnumerable<PartRequestDto>> GetByCustomerAsync(int customerId);
    Task<PartRequestDto> CreateAsync(CreatePartRequestDto dto);
    Task<bool> UpdateStatusAsync(int id, UpdatePartRequestStatusDto dto);
    Task<bool> DeleteAsync(int id);
}
