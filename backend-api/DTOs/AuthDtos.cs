using System.ComponentModel.DataAnnotations;

namespace WeatherAPI.DTOs;

public class CustomerRegisterDto
{
    [Required] public string FirstName { get; set; } = string.Empty;
    [Required] public string LastName { get; set; } = string.Empty;
    [Required, EmailAddress] public string Email { get; set; } = string.Empty;
    public string? Phone { get; set; }
    public string? Address { get; set; }
    [Required, MinLength(6)] public string Password { get; set; } = string.Empty;
    [Required] public string Otp { get; set; } = string.Empty;
}

public class CustomerLoginDto
{
    [Required, EmailAddress] public string Email { get; set; } = string.Empty;
    [Required] public string Password { get; set; } = string.Empty;
}

public class StaffLoginDto
{
    [Required, EmailAddress] public string Email { get; set; } = string.Empty;
    [Required] public string Password { get; set; } = string.Empty;
}

public class LoginResponseDto
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Role { get; set; } = string.Empty;
    public bool MustChangePassword { get; set; } = false;
}

public class SendOtpDto
{
    [Required, EmailAddress] public string Email { get; set; } = string.Empty;
    public string? Name { get; set; }
    [Required] public string Purpose { get; set; } = string.Empty; // "register" | "forgot-password"
}

public class VerifyOtpDto
{
    [Required, EmailAddress] public string Email { get; set; } = string.Empty;
    [Required] public string Code { get; set; } = string.Empty;
    [Required] public string Purpose { get; set; } = string.Empty;
}

public class ResetPasswordDto
{
    [Required, EmailAddress] public string Email { get; set; } = string.Empty;
    [Required] public string Otp { get; set; } = string.Empty;
    [Required, MinLength(6)] public string NewPassword { get; set; } = string.Empty;
}

public class VendorLoginDto
{
    [Required, EmailAddress] public string Email { get; set; } = string.Empty;
    [Required] public string Password { get; set; } = string.Empty;
}

public class ChangePasswordRequestDto
{
    [Required, EmailAddress] public string Email { get; set; } = string.Empty;
    [Required] public string CurrentPassword { get; set; } = string.Empty;
    [Required, MinLength(6)] public string NewPassword { get; set; } = string.Empty;
}
