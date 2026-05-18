using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using WeatherAPI.DTOs;

[ApiController]
[Route("api/[controller]")]
public class LoyaltyController : ControllerBase
{
    private readonly AppDbContext _context;
    public LoyaltyController(AppDbContext context) => _context = context;

    // GET api/loyalty
    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var accounts = await _context.LoyaltyAccounts
            .Include(la => la.Customer)
            .OrderByDescending(la => la.TotalPoints)
            .Select(la => ToDto(la))
            .ToListAsync();
        return Ok(accounts);
    }

    // GET api/loyalty/by-customer/{customerId}
    [HttpGet("by-customer/{customerId:int}")]
    public async Task<IActionResult> ByCustomer(int customerId)
    {
        var la = await _context.LoyaltyAccounts
            .Include(l => l.Customer)
            .FirstOrDefaultAsync(l => l.CustomerId == customerId);

        if (la == null)
            return Ok(new LoyaltyAccountDto
            {
                CustomerId = customerId,
                TotalPoints = 0,
                RedeemedPoints = 0,
                AvailablePoints = 0,
                Tier = "Bronze",
                DiscountPercent = 0
            });

        return Ok(ToDto(la));
    }

    // FIX #11: POST api/loyalty/{customerId}/adjust — staff can manually adjust points
    [HttpPost("{customerId:int}/adjust")]
    public async Task<IActionResult> Adjust(int customerId, [FromBody] LoyaltyAdjustDto dto)
    {
        var customerExists = await _context.Customers.AnyAsync(c => c.Id == customerId);
        if (!customerExists) return NotFound(new { message = "Customer not found." });

        var loyalty = await _context.LoyaltyAccounts
            .FirstOrDefaultAsync(la => la.CustomerId == customerId);

        if (loyalty == null)
        {
            loyalty = new LoyaltyAccount { CustomerId = customerId };
            _context.LoyaltyAccounts.Add(loyalty);
        }

        if (dto.Points > 0)
        {
            loyalty.TotalPoints += dto.Points;
        }
        else if (dto.Points < 0)
        {
            var deduct = Math.Abs(dto.Points);
            if (deduct > loyalty.AvailablePoints)
                return BadRequest(new { message = $"Cannot deduct {deduct} points. Available: {loyalty.AvailablePoints}." });
            // Treat manual deductions as redemptions
            loyalty.RedeemedPoints += deduct;
        }

        loyalty.UpdatedAt = DateTime.UtcNow;
        await _context.SaveChangesAsync();

        return Ok(new { message = $"Points adjusted by {dto.Points:+#;-#;0}. New available: {loyalty.AvailablePoints}." });
    }

    private static LoyaltyAccountDto ToDto(LoyaltyAccount la) => new()
    {
        CustomerId = la.CustomerId,
        CustomerName = la.Customer.FirstName + " " + la.Customer.LastName,
        TotalPoints = la.TotalPoints,
        RedeemedPoints = la.RedeemedPoints,
        AvailablePoints = la.AvailablePoints,
        Tier = la.Tier,
        DiscountPercent = la.Tier == "Gold" ? 10 : la.Tier == "Silver" ? 5 : 0
    };
}
