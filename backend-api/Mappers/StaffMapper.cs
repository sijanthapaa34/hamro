using WeatherAPI.DTOs;

namespace WeatherAPI.Mappers;

public static class StaffMapper
{
    public static StaffDto ToDto(Staff s) => new()
    {
        Id = s.Id,
        FullName = s.FullName,
        Email = s.Email,
        Phone = s.Phone,
        Role = s.Role,
        IsActive = s.IsActive,
        MustChangePassword = s.MustChangePassword,
        CreatedAt = s.CreatedAt
    };

    public static Staff ToEntity(CreateStaffDto dto, string passwordHash) => new()
    {
        FullName = dto.FullName,
        Email = dto.Email,
        Phone = dto.Phone,
        Role = dto.Role,
        PasswordHash = passwordHash,
        MustChangePassword = true,
        IsActive = true
    };

    public static void ApplyUpdate(UpdateStaffDto dto, Staff s)
    {
        s.FullName = dto.FullName;
        s.Email = dto.Email;
        s.Phone = dto.Phone;
        s.Role = dto.Role;
        s.IsActive = dto.IsActive;
    }
}
