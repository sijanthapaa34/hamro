using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

/// <summary>
/// Public read-only endpoint that returns all dropdown data needed by customer forms.
/// No auth required — this is reference data only.
/// </summary>
[ApiController]
[Route("api/catalog")]
public class CatalogController : ControllerBase
{
    private readonly AppDbContext _context;
    public CatalogController(AppDbContext context) => _context = context;

    /// <summary>
    /// GET api/catalog
    /// Returns vehicle makes+models, part categories+products, and supplier brands
    /// in a single call so the frontend only needs one request.
    /// </summary>
    [HttpGet]
    public async Task<IActionResult> Get()
    {
        // Vehicle makes registered by staff
        var makes = await _context.VehicleMakes
            .Where(m => m.IsActive)
            .OrderBy(m => m.Name)
            .Select(m => new
            {
                m.Id,
                m.Name,
                Models = string.IsNullOrEmpty(m.Models)
                    ? new List<string>()
                    : m.Models.Split(',', StringSplitOptions.RemoveEmptyEntries)
                              .Select(x => x.Trim())
                              .OrderBy(x => x)
                              .ToList()
            })
            .ToListAsync();

        // Part categories with their product names
        var categories = await _context.Categories
            .Include(c => c.Products)
            .OrderBy(c => c.Name)
            .Select(c => new
            {
                c.Id,
                c.Name,
                Parts = c.Products
                    .OrderBy(p => p.Name)
                    .Select(p => new { p.Id, p.Name })
                    .ToList()
            })
            .ToListAsync();

        // Active suppliers as preferred brands
        var brands = await _context.Suppliers
            .Where(s => s.IsActive)
            .OrderBy(s => s.Name)
            .Select(s => new { s.Id, s.Name })
            .ToListAsync();

        return Ok(new { makes, categories, brands });
    }

    /// <summary>GET api/catalog/makes — just vehicle makes+models</summary>
    [HttpGet("makes")]
    public async Task<IActionResult> GetMakes()
    {
        var makes = await _context.VehicleMakes
            .Where(m => m.IsActive)
            .OrderBy(m => m.Name)
            .Select(m => new
            {
                m.Id,
                m.Name,
                Models = string.IsNullOrEmpty(m.Models)
                    ? new List<string>()
                    : m.Models.Split(',', StringSplitOptions.RemoveEmptyEntries)
                              .Select(x => x.Trim()).OrderBy(x => x).ToList()
            })
            .ToListAsync();
        return Ok(makes);
    }

    /// <summary>GET api/catalog/parts — categories with product names</summary>
    [HttpGet("parts")]
    public async Task<IActionResult> GetParts()
    {
        var categories = await _context.Categories
            .Include(c => c.Products)
            .OrderBy(c => c.Name)
            .Select(c => new
            {
                c.Id,
                c.Name,
                Parts = c.Products.OrderBy(p => p.Name).Select(p => new { p.Id, p.Name }).ToList()
            })
            .ToListAsync();
        return Ok(categories);
    }

    /// <summary>GET api/catalog/brands — active suppliers as brand options</summary>
    [HttpGet("brands")]
    public async Task<IActionResult> GetBrands()
    {
        var brands = await _context.Suppliers
            .Where(s => s.IsActive)
            .OrderBy(s => s.Name)
            .Select(s => new { s.Id, s.Name })
            .ToListAsync();
        return Ok(brands);
    }
}
