using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using WeatherAPI.DTOs;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly IEmailService _emailService;

    public AuthController(AppDbContext context, IEmailService emailService)
    {
        _context = context;
        _emailService = emailService;
    }

    // POST api/auth/send-otp
    [HttpPost("send-otp")]
    public async Task<IActionResult> SendOtp(SendOtpDto dto)
    {
        // Check if email exists for forgot-password
        if (dto.Purpose == "forgot-password")
        {
            var exists = await _context.Customers.AnyAsync(c => c.Email == dto.Email)
                || await _context.Staff.AnyAsync(s => s.Email == dto.Email);
            if (!exists) return NotFound(new { message = "Email not found." });
        }

        // Generate 6-digit OTP
        var otp = new Random().Next(100000, 999999).ToString();

        // Save to DB
        _context.OtpRecords.Add(new OtpRecord
        {
            Email = dto.Email,
            Code = otp,
            Purpose = dto.Purpose,
            ExpiresAt = DateTime.UtcNow.AddMinutes(10)
        });
        await _context.SaveChangesAsync();

        // Send email
        await _emailService.SendOtpAsync(dto.Email, dto.Name ?? "User", otp, dto.Purpose);

        return Ok(new { message = "OTP sent to your email." });
    }

    // POST api/auth/verify-otp
    [HttpPost("verify-otp")]
    public async Task<IActionResult> VerifyOtp(VerifyOtpDto dto)
    {
        var record = await _context.OtpRecords
            .Where(o => o.Email == dto.Email && o.Code == dto.Code && o.Purpose == dto.Purpose && !o.Used)
            .OrderByDescending(o => o.CreatedAt)
            .FirstOrDefaultAsync();

        if (record == null) return BadRequest(new { message = "Invalid or expired OTP." });
        if (record.ExpiresAt < DateTime.UtcNow) return BadRequest(new { message = "OTP expired." });

        record.Used = true;
        await _context.SaveChangesAsync();

        return Ok(new { message = "OTP verified successfully." });
    }

    // POST api/auth/register — Customer self-registration with OTP
    [HttpPost("register")]
    public async Task<IActionResult> Register(CustomerRegisterDto dto)
    {
        if (await _context.Customers.AnyAsync(c => c.Email == dto.Email))
            return BadRequest(new { message = "Email already registered." });

        // Verify OTP first
        var otpValid = await _context.OtpRecords
            .Where(o => o.Email == dto.Email && o.Code == dto.Otp && o.Purpose == "register" && o.Used)
            .AnyAsync();

        if (!otpValid) return BadRequest(new { message = "Invalid or unverified OTP." });

        var customer = new Customer
        {
            FirstName = dto.FirstName,
            LastName = dto.LastName,
            Email = dto.Email,
            Phone = dto.Phone,
            Address = dto.Address,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.Password)
        };

        _context.Customers.Add(customer);
        await _context.SaveChangesAsync();

        return Ok(new LoginResponseDto
        {
            Id = customer.Id,
            Name = $"{customer.FirstName} {customer.LastName}",
            Email = customer.Email,
            Role = "Customer"
        });
    }

    // POST api/auth/reset-password
    [HttpPost("reset-password")]
    public async Task<IActionResult> ResetPassword(ResetPasswordDto dto)
    {
        // Verify OTP
        var otpValid = await _context.OtpRecords
            .Where(o => o.Email == dto.Email && o.Code == dto.Otp && o.Purpose == "forgot-password" && o.Used)
            .AnyAsync();

        if (!otpValid) return BadRequest(new { message = "Invalid or unverified OTP." });

        // Try customer first
        var customer = await _context.Customers.FirstOrDefaultAsync(c => c.Email == dto.Email);
        if (customer != null)
        {
            customer.PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.NewPassword);
            await _context.SaveChangesAsync();
            return Ok(new { message = "Password reset successfully." });
        }

        // Try staff
        var staff = await _context.Staff.FirstOrDefaultAsync(s => s.Email == dto.Email);
        if (staff != null)
        {
            staff.PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.NewPassword);
            await _context.SaveChangesAsync();
            return Ok(new { message = "Password reset successfully." });
        }

        // Try vendor
        var vendor = await _context.Suppliers.FirstOrDefaultAsync(s => s.Email == dto.Email);
        if (vendor != null)
        {
            vendor.PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.NewPassword);
            await _context.SaveChangesAsync();
            return Ok(new { message = "Password reset successfully." });
        }

        return NotFound(new { message = "User not found." });
    }

    // POST api/auth/customer-login
    [HttpPost("customer-login")]
    public async Task<IActionResult> CustomerLogin(CustomerLoginDto dto)
    {
        var customer = await _context.Customers.FirstOrDefaultAsync(c => c.Email == dto.Email);
        if (customer == null || string.IsNullOrEmpty(customer.PasswordHash))
            return Unauthorized(new { message = "Invalid credentials." });

        if (!BCrypt.Net.BCrypt.Verify(dto.Password, customer.PasswordHash))
            return Unauthorized(new { message = "Invalid credentials." });

        return Ok(new LoginResponseDto
        {
            Id = customer.Id,
            Name = $"{customer.FirstName} {customer.LastName}",
            Email = customer.Email,
            Role = "Customer"
        });
    }

    // POST api/auth/login — unified login
    [HttpPost("login")]
    public async Task<IActionResult> Login(StaffLoginDto dto)
    {
        // Try staff / admin first
        var staff = await _context.Staff.FirstOrDefaultAsync(s => s.Email == dto.Email && s.IsActive);
        if (staff != null && BCrypt.Net.BCrypt.Verify(dto.Password, staff.PasswordHash))
        {
            return Ok(new LoginResponseDto
            {
                Id = staff.Id,
                Name = staff.FullName,
                Email = staff.Email,
                Role = staff.Role,
                MustChangePassword = staff.MustChangePassword
            });
        }

        // Try customer
        var customer = await _context.Customers.FirstOrDefaultAsync(c => c.Email == dto.Email);
        if (customer != null && !string.IsNullOrEmpty(customer.PasswordHash)
            && BCrypt.Net.BCrypt.Verify(dto.Password, customer.PasswordHash))
        {
            return Ok(new LoginResponseDto
            {
                Id = customer.Id,
                Name = $"{customer.FirstName} {customer.LastName}",
                Email = customer.Email,
                Role = "Customer"
            });
        }

        // Try vendor
        var vendor = await _context.Suppliers.FirstOrDefaultAsync(s => s.Email == dto.Email && s.IsActive);
        if (vendor != null && !string.IsNullOrEmpty(vendor.PasswordHash)
            && BCrypt.Net.BCrypt.Verify(dto.Password, vendor.PasswordHash))
        {
            return Ok(new LoginResponseDto
            {
                Id = vendor.Id,
                Name = vendor.Name,
                Email = vendor.Email,
                Role = "Vendor",
                MustChangePassword = vendor.MustChangePassword
            });
        }

        return Unauthorized(new { message = "Invalid email or password." });
    }

    // POST api/auth/vendor-login
    [HttpPost("vendor-login")]
    public async Task<IActionResult> VendorLogin(VendorLoginDto dto)
    {
        var supplier = await _context.Suppliers
            .FirstOrDefaultAsync(s => s.Email == dto.Email && s.IsActive);

        if (supplier == null || string.IsNullOrEmpty(supplier.PasswordHash))
            return Unauthorized(new { message = "Invalid credentials." });

        if (!BCrypt.Net.BCrypt.Verify(dto.Password, supplier.PasswordHash))
            return Unauthorized(new { message = "Invalid credentials." });

        return Ok(new LoginResponseDto
        {
            Id = supplier.Id,
            Name = supplier.Name,
            Email = supplier.Email,
            Role = "Vendor",
            MustChangePassword = supplier.MustChangePassword
        });
    }

    // POST api/auth/setup — one-time admin creation
    [HttpPost("setup")]
    public async Task<IActionResult> Setup()
    {
        if (await _context.Staff.AnyAsync(s => s.Email == "admin@sangrila.com"))
            return BadRequest(new { message = "Admin already exists." });

        _context.Staff.Add(new Staff
        {
            FullName = "System Admin",
            Email = "admin@sangrila.com",
            Phone = "0000000000",
            Role = "Admin",
            IsActive = true,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword("Admin@123"),
            CreatedAt = DateTime.UtcNow
        });

        await _context.SaveChangesAsync();
        return Ok(new { message = "Admin created.", email = "admin@sangrila.com", password = "Admin@123" });
    }

    // POST api/auth/staff-login
    [HttpPost("staff-login")]
    public async Task<IActionResult> StaffLogin(StaffLoginDto dto)
    {
        var staff = await _context.Staff.FirstOrDefaultAsync(s => s.Email == dto.Email && s.IsActive);
        if (staff == null)
            return Unauthorized(new { message = "Invalid credentials." });

        if (!BCrypt.Net.BCrypt.Verify(dto.Password, staff.PasswordHash))
            return Unauthorized(new { message = "Invalid credentials." });

        return Ok(new LoginResponseDto
        {
            Id = staff.Id,
            Name = staff.FullName,
            Email = staff.Email,
            Role = staff.Role,
            MustChangePassword = staff.MustChangePassword
        });
    }

    // POST api/auth/change-password — staff/vendor changes their own password after first login
    [HttpPost("change-password")]
    public async Task<IActionResult> ChangePassword(ChangePasswordRequestDto dto)
    {
        // Try staff
        var staff = await _context.Staff.FirstOrDefaultAsync(s => s.Email == dto.Email);
        if (staff != null)
        {
            if (!BCrypt.Net.BCrypt.Verify(dto.CurrentPassword, staff.PasswordHash))
                return BadRequest(new { message = "Current password is incorrect." });

            staff.PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.NewPassword);
            staff.MustChangePassword = false;
            await _context.SaveChangesAsync();
            return Ok(new { message = "Password changed successfully." });
        }

        // Try vendor
        var vendor = await _context.Suppliers.FirstOrDefaultAsync(s => s.Email == dto.Email);
        if (vendor != null)
        {
            if (!BCrypt.Net.BCrypt.Verify(dto.CurrentPassword, vendor.PasswordHash))
                return BadRequest(new { message = "Current password is incorrect." });

            vendor.PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.NewPassword);
            vendor.MustChangePassword = false;
            await _context.SaveChangesAsync();
            return Ok(new { message = "Password changed successfully." });
        }

        return NotFound(new { message = "User not found." });
    }
}
