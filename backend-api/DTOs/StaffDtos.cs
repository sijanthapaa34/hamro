using System.ComponentModel.DataAnnotations;

namespace WeatherAPI.DTOs;

public class CreateStaffDto
{
    [Required] public string FullName { get; set; } = string.Empty;
    [Required, EmailAddress] public string Email { get; set; } = string.Empty;
    public string? Phone { get; set; }
    [Required] public string Role { get; set; } = "Staff";
    // Password is now auto-generated — this field is ignored on create
}

public class UpdateStaffDto
{
    [Required] public string FullName { get; set; } = string.Empty;
    [Required, EmailAddress] public string Email { get; set; } = string.Empty;
    public string? Phone { get; set; }
    [Required] public string Role { get; set; } = "Staff";
    public bool IsActive { get; set; } = true;
}

public class StaffDto
{
    public int Id { get; set; }
    public string FullName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string? Phone { get; set; }
    public string Role { get; set; } = string.Empty;
    public bool IsActive { get; set; }
    public bool MustChangePassword { get; set; }
    public DateTime CreatedAt { get; set; }
}

public class ChangePasswordDto
{
    [Required] public string CurrentPassword { get; set; } = string.Empty;
    [Required, MinLength(6)] public string NewPassword { get; set; } = string.Empty;
}

public class ResetStaffPasswordDto
{
    // Admin resets a staff member's password — no current password needed
    [Required] public int StaffId { get; set; }
}
