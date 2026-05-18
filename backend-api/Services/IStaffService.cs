using WeatherAPI.DTOs;

namespace WeatherAPI.Services;

public interface IStaffService
{
    Task<IEnumerable<StaffDto>> GetAllAsync();
    Task<StaffDto?> GetByIdAsync(int id);
    Task<(StaffDto Dto, string? Error)> CreateAsync(CreateStaffDto dto);
    Task<bool> UpdateAsync(int id, UpdateStaffDto dto);
    Task<bool> ActivateAsync(int id);
    Task<bool> DeactivateAsync(int id);
    Task<(bool Success, string? Error)> ResetPasswordAsync(int id);
    Task<bool> DeleteAsync(int id);
}
