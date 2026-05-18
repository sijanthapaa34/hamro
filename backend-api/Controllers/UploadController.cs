using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

[ApiController]
[Route("api/[controller]")]
public class UploadController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly IWebHostEnvironment _env;

    public UploadController(AppDbContext context, IWebHostEnvironment env)
    {
        _context = context;
        _env = env;
    }

    private static readonly string[] AllowedExtensions = [".jpg", ".jpeg", ".png", ".webp"];

    private async Task<string> SaveFile(IFormFile file, string folder)
    {
        var ext = Path.GetExtension(file.FileName).ToLowerInvariant();
        if (!AllowedExtensions.Contains(ext))
            throw new InvalidOperationException("Only jpg, png, webp allowed.");

        var fileName = $"{Guid.NewGuid()}{ext}";
        var dir = Path.Combine(_env.ContentRootPath, "uploads", folder);
        Directory.CreateDirectory(dir);
        var path = Path.Combine(dir, fileName);

        using var stream = new FileStream(path, FileMode.Create);
        await file.CopyToAsync(stream);

        return $"/uploads/{folder}/{fileName}";
    }

    // ── Product photos (multiple) ──────────────────────────
    [HttpPost("product/{id:int}/photos")]
    public async Task<IActionResult> UploadProductPhotos(int id, [FromForm] List<IFormFile> files)
    {
        var product = await _context.Products.FindAsync(id);
        if (product == null) return NotFound();

        var existing = string.IsNullOrEmpty(product.PhotoPaths)
            ? new List<string>()
            : product.PhotoPaths.Split(',', StringSplitOptions.RemoveEmptyEntries).ToList();

        foreach (var file in files)
        {
            var path = await SaveFile(file, "products");
            existing.Add(path);
        }

        product.PhotoPaths = string.Join(",", existing);
        await _context.SaveChangesAsync();

        return Ok(new { photos = existing });
    }

    [HttpDelete("product/{id:int}/photo")]
    public async Task<IActionResult> DeleteProductPhoto(int id, [FromQuery] string path)
    {
        var product = await _context.Products.FindAsync(id);
        if (product == null) return NotFound();

        var photos = string.IsNullOrEmpty(product.PhotoPaths)
            ? new List<string>()
            : product.PhotoPaths.Split(',', StringSplitOptions.RemoveEmptyEntries).ToList();

        photos.Remove(path);
        product.PhotoPaths = string.Join(",", photos);
        await _context.SaveChangesAsync();

        // delete physical file
        var physical = Path.Combine(_env.ContentRootPath, path.TrimStart('/').Replace('/', Path.DirectorySeparatorChar));
        if (System.IO.File.Exists(physical)) System.IO.File.Delete(physical);

        return Ok(new { photos });
    }

    // ── Vehicle photos (multiple) ──────────────────────────
    [HttpPost("vehicle/{id:int}/photos")]
    public async Task<IActionResult> UploadVehiclePhotos(int id, [FromForm] List<IFormFile> files)
    {
        var vehicle = await _context.Vehicles.FindAsync(id);
        if (vehicle == null) return NotFound();

        var existing = string.IsNullOrEmpty(vehicle.PhotoPaths)
            ? new List<string>()
            : vehicle.PhotoPaths.Split(',', StringSplitOptions.RemoveEmptyEntries).ToList();

        foreach (var file in files)
        {
            var path = await SaveFile(file, "vehicles");
            existing.Add(path);
        }

        vehicle.PhotoPaths = string.Join(",", existing);
        await _context.SaveChangesAsync();

        return Ok(new { photos = existing });
    }

    [HttpDelete("vehicle/{id:int}/photo")]
    public async Task<IActionResult> DeleteVehiclePhoto(int id, [FromQuery] string path)
    {
        var vehicle = await _context.Vehicles.FindAsync(id);
        if (vehicle == null) return NotFound();

        var photos = string.IsNullOrEmpty(vehicle.PhotoPaths)
            ? new List<string>()
            : vehicle.PhotoPaths.Split(',', StringSplitOptions.RemoveEmptyEntries).ToList();

        photos.Remove(path);
        vehicle.PhotoPaths = string.Join(",", photos);
        await _context.SaveChangesAsync();

        var physical = Path.Combine(_env.ContentRootPath, path.TrimStart('/').Replace('/', Path.DirectorySeparatorChar));
        if (System.IO.File.Exists(physical)) System.IO.File.Delete(physical);

        return Ok(new { photos });
    }

    // ── Part request photos (multiple) ────────────────────
    [HttpPost("part-request/{id:int}/photos")]
    public async Task<IActionResult> UploadPartRequestPhotos(int id, [FromForm] List<IFormFile> files)
    {
        var pr = await _context.PartRequests.FindAsync(id);
        if (pr == null) return NotFound();

        var existing = string.IsNullOrEmpty(pr.PhotoPaths)
            ? new List<string>()
            : pr.PhotoPaths.Split(',', StringSplitOptions.RemoveEmptyEntries).ToList();

        foreach (var file in files)
        {
            var path = await SaveFile(file, "part-requests");
            existing.Add(path);
        }

        pr.PhotoPaths = string.Join(",", existing);
        await _context.SaveChangesAsync();
        return Ok(new { photos = existing });
    }

    [HttpDelete("part-request/{id:int}/photo")]
    public async Task<IActionResult> DeletePartRequestPhoto(int id, [FromQuery] string path)
    {
        var pr = await _context.PartRequests.FindAsync(id);
        if (pr == null) return NotFound();

        var photos = string.IsNullOrEmpty(pr.PhotoPaths)
            ? new List<string>()
            : pr.PhotoPaths.Split(',', StringSplitOptions.RemoveEmptyEntries).ToList();

        photos.Remove(path);
        pr.PhotoPaths = string.Join(",", photos);
        await _context.SaveChangesAsync();

        var physical = Path.Combine(_env.ContentRootPath, path.TrimStart('/').Replace('/', Path.DirectorySeparatorChar));
        if (System.IO.File.Exists(physical)) System.IO.File.Delete(physical);

        return Ok(new { photos });
    }

    // ── Customer profile photo (single) ───────────────────
    [HttpPost("customer/{id:int}/profile-photo")]
    public async Task<IActionResult> UploadProfilePhoto(int id, [FromForm] IFormFile file)
    {
        var customer = await _context.Customers.FindAsync(id);
        if (customer == null) return NotFound();

        // delete old photo
        if (!string.IsNullOrEmpty(customer.ProfilePhoto))
        {
            var old = Path.Combine(_env.ContentRootPath, customer.ProfilePhoto.TrimStart('/').Replace('/', Path.DirectorySeparatorChar));
            if (System.IO.File.Exists(old)) System.IO.File.Delete(old);
        }

        var path = await SaveFile(file, "profiles");
        customer.ProfilePhoto = path;
        await _context.SaveChangesAsync();

        return Ok(new { profilePhoto = path });
    }
}
