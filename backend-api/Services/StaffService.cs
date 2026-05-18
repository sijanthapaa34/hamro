using WeatherAPI.DAOs;
using WeatherAPI.DTOs;
using WeatherAPI.Mappers;

namespace WeatherAPI.Services;

public class StaffService : IStaffService
{
    private static readonly HashSet<string> AllowedRoles =
        new(StringComparer.OrdinalIgnoreCase) { "Admin", "Staff", "Technician", "Receptionist" };

    private readonly IStaffDao _dao;
    private readonly IEmailService _email;

    public StaffService(IStaffDao dao, IEmailService email)
    {
        _dao = dao;
        _email = email;
    }

    public async Task<IEnumerable<StaffDto>> GetAllAsync()
    {
        var staff = await _dao.GetAllAsync();
        return staff.Select(StaffMapper.ToDto);
    }

    public async Task<StaffDto?> GetByIdAsync(int id)
    {
        var s = await _dao.GetByIdAsync(id);
        return s is null ? null : StaffMapper.ToDto(s);
    }

    public async Task<(StaffDto Dto, string? Error)> CreateAsync(CreateStaffDto dto)
    {
        // FIX #15: Validate role
        if (!AllowedRoles.Contains(dto.Role))
            return (null!, $"Invalid role '{dto.Role}'. Allowed: {string.Join(", ", AllowedRoles)}.");

        if (await _dao.EmailExistsAsync(dto.Email))
            return (null!, "Email already exists.");

        // FIX #13: Use Random.Shared instead of new Random()
        var tempPassword = GeneratePassword(dto.FullName);
        var staff = StaffMapper.ToEntity(dto, BCrypt.Net.BCrypt.HashPassword(tempPassword));

        await _dao.AddAsync(staff);
        await _dao.SaveAsync();

        try { await _email.SendStaffCredentialsAsync(staff.Email, staff.FullName, staff.Role, tempPassword); }
        catch (Exception ex) { Console.WriteLine($"[Email] {ex.Message}"); }

        return (StaffMapper.ToDto(staff), null);
    }

    public async Task<bool> UpdateAsync(int id, UpdateStaffDto dto)
    {
        var staff = await _dao.GetByIdAsync(id);
        if (staff is null) return false;

        // FIX #16: Check email uniqueness on update (exclude current staff member)
        if (!string.Equals(staff.Email, dto.Email, StringComparison.OrdinalIgnoreCase)
            && await _dao.EmailExistsAsync(dto.Email))
            throw new InvalidOperationException("Email already in use by another staff member.");

        // FIX #15: Validate role on update
        if (!AllowedRoles.Contains(dto.Role))
            throw new InvalidOperationException($"Invalid role '{dto.Role}'. Allowed: {string.Join(", ", AllowedRoles)}.");

        StaffMapper.ApplyUpdate(dto, staff);
        await _dao.SaveAsync();
        return true;
    }

    public async Task<bool> ActivateAsync(int id)
    {
        var staff = await _dao.GetByIdAsync(id);
        if (staff is null) return false;
        staff.IsActive = true;
        await _dao.SaveAsync();
        return true;
    }

    public async Task<bool> DeactivateAsync(int id)
    {
        var staff = await _dao.GetByIdAsync(id);
        if (staff is null) return false;
        staff.IsActive = false;
        await _dao.SaveAsync();
        return true;
    }

    public async Task<(bool Success, string? Error)> ResetPasswordAsync(int id)
    {
        var staff = await _dao.GetByIdAsync(id);
        if (staff is null) return (false, null);

        var tempPassword = GeneratePassword(staff.FullName);
        staff.PasswordHash = BCrypt.Net.BCrypt.HashPassword(tempPassword);
        staff.MustChangePassword = true;
        await _dao.SaveAsync();

        try { await _email.SendStaffCredentialsAsync(staff.Email, staff.FullName, staff.Role, tempPassword); }
        catch (Exception ex) { Console.WriteLine($"[Email] {ex.Message}"); }

        return (true, null);
    }

    public async Task<bool> DeleteAsync(int id)
        => await _dao.DeleteAsync(id);

    // FIX #13: Use Random.Shared — thread-safe, no allocation
    private static string GeneratePassword(string name)
    {
        var part = new string(name.Where(char.IsLetter).Take(6).ToArray());
        return $"{part}@{Random.Shared.Next(1000, 9999)}";
    }
}
