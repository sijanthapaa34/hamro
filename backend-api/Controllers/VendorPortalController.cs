using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using WeatherAPI.DTOs;

/// <summary>
/// Vendor-facing portal — vendors see their own products and purchase invoices.
/// </summary>
[ApiController]
[Route("api/vendor-portal")]
public class VendorPortalController : ControllerBase
{
    private readonly AppDbContext _context;
    public VendorPortalController(AppDbContext context) => _context = context;

    // PUT api/vendor-portal/{vendorId}/change-password
    [HttpPut("{vendorId:int}/change-password")]
    public async Task<IActionResult> ChangePassword(int vendorId, [FromBody] VendorChangePasswordDto dto)
    {
        var supplier = await _context.Suppliers.FindAsync(vendorId);
        if (supplier == null) return NotFound();

        if (string.IsNullOrEmpty(supplier.PasswordHash) ||
            !BCrypt.Net.BCrypt.Verify(dto.CurrentPassword, supplier.PasswordHash))
            return BadRequest(new { message = "Current password is incorrect." });

        supplier.PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.NewPassword);
        supplier.MustChangePassword = false;
        await _context.SaveChangesAsync();

        return Ok(new { message = "Password changed successfully." });
    }

    // GET api/vendor-portal/{vendorId}/profile
    [HttpGet("{vendorId:int}/profile")]
    public async Task<IActionResult> GetProfile(int vendorId)
    {
        var s = await _context.Suppliers.FindAsync(vendorId);
        if (s == null) return NotFound();
        return Ok(new SupplierDto
        {
            Id = s.Id, Name = s.Name, Email = s.Email, Phone = s.Phone,
            Address = s.Address, ContactPerson = s.ContactPerson,
            IsActive = s.IsActive, HasPortalAccess = s.PasswordHash != null,
            CreatedAt = s.CreatedAt
        });
    }

    // PUT api/vendor-portal/{vendorId}/profile
    [HttpPut("{vendorId:int}/profile")]
    public async Task<IActionResult> UpdateProfile(int vendorId, UpdateVendorProfileDto dto)
    {
        var s = await _context.Suppliers.FindAsync(vendorId);
        if (s == null) return NotFound();
        s.Phone = dto.Phone;
        s.Address = dto.Address;
        s.ContactPerson = dto.ContactPerson;
        await _context.SaveChangesAsync();
        return NoContent();
    }

    // GET api/vendor-portal/{vendorId}/products
    [HttpGet("{vendorId:int}/products")]
    public async Task<IActionResult> GetProducts(int vendorId)
    {
        var products = await _context.Products
            .Where(p => p.SupplierId == vendorId)
            .Include(p => p.Category)
            .Select(p => new
            {
                p.Id, p.Name, p.SKU, p.Price, p.StockQty,
                Category = p.Category.Name
            })
            .ToListAsync();
        return Ok(products);
    }

    // GET api/vendor-portal/{vendorId}/purchase-invoices
    [HttpGet("{vendorId:int}/purchase-invoices")]
    public async Task<IActionResult> GetPurchaseInvoices(int vendorId)
    {
        var invoices = await _context.PurchaseInvoices
            .Where(pi => pi.SupplierId == vendorId)
            .Include(pi => pi.Items).ThenInclude(i => i.Product)
            .OrderByDescending(pi => pi.InvoiceDate)
            .Select(pi => new
            {
                pi.Id,
                pi.InvoiceDate,
                pi.TotalAmount,
                pi.Notes,
                Items = pi.Items.Select(i => new
                {
                    i.Product.Name,
                    i.Quantity,
                    i.UnitCost,
                    Subtotal = i.Quantity * i.UnitCost
                }).ToList()
            })
            .ToListAsync();
        return Ok(invoices);
    }

    // GET api/vendor-portal/{vendorId}/summary
    [HttpGet("{vendorId:int}/summary")]
    public async Task<IActionResult> GetSummary(int vendorId)
    {
        var totalProducts = await _context.Products.CountAsync(p => p.SupplierId == vendorId);
        var totalInvoices = await _context.PurchaseInvoices.CountAsync(pi => pi.SupplierId == vendorId);
        var totalValue = await _context.PurchaseInvoices
            .Where(pi => pi.SupplierId == vendorId)
            .SumAsync(pi => pi.TotalAmount);
        var lowStock = await _context.Products
            .CountAsync(p => p.SupplierId == vendorId && p.StockQty < 5);

        return Ok(new { totalProducts, totalInvoices, totalValue, lowStock });
    }
}

public class UpdateVendorProfileDto
{
    public string? Phone { get; set; }
    public string? Address { get; set; }
    public string? ContactPerson { get; set; }
}

public class VendorChangePasswordDto
{
    public string CurrentPassword { get; set; } = string.Empty;
    public string NewPassword { get; set; } = string.Empty;
}
