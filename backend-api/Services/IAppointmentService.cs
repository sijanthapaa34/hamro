using WeatherAPI.DTOs;

namespace WeatherAPI.Services;

public interface IAppointmentService
{
    Task<IEnumerable<AppointmentDto>> GetAllAsync();
    Task<AppointmentDto?> GetByIdAsync(int id);
    Task<IEnumerable<AppointmentDto>> GetByCustomerAsync(int customerId);
    Task<(int Id, int QueueNumber, string? ConflictReason)> CreateAsync(CreateAppointmentDto dto);
    Task<(bool Success, string? ConflictReason)> UpdateAsync(int id, UpdateAppointmentDto dto);
    Task<bool> DeleteAsync(int id);

    /// <summary>
    /// Returns all active technicians (Staff) who are free at the given date+time.
    /// If time is null/empty, returns all active technicians.
    /// </summary>
    Task<IEnumerable<AvailableTechnicianDto>> GetAvailableTechniciansAsync(DateTime date, string? time);
}
