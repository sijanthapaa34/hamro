using Microsoft.EntityFrameworkCore;
using WeatherAPI.DAOs;
using WeatherAPI.DTOs;
using WeatherAPI.Mappers;

namespace WeatherAPI.Services;

public class SupplierService : ISupplierService
{
    private readonly ISupplierDao _dao;
    private readonly IEmailService _email;
    private readonly AppDbContext _context;

    public SupplierService(ISupplierDao dao, IEmailService email, AppDbContext context)
    {
        _dao = dao;
        _email = email;
        _context = context;
    }

    public async Task<IEnumerable<SupplierDto>> GetAllAsync()
    {
        var suppliers = await _dao.GetAllAsync();
        return suppliers.Select(SupplierMapper.ToDto);
    }

    public async Task<SupplierDto?> GetByIdAsync(int id)
    {
        var s = await _dao.GetByIdAsync(id);
        return s is null ? null : SupplierMapper.ToDto(s);
    }

    public async Task<IEnumerable<SupplierWithProductsDto>> GetAllWithProductsAsync()
    {
        var suppliers = await _dao.GetAllAsync();
        return suppliers.Select(SupplierMapper.ToWithProductsDto);
    }

    public async Task<(SupplierDto Dto, string? Error)> CreateAsync(CreateSupplierDto dto)
    {
        if (await _dao.EmailExistsAsync(dto.Email))
            return (null!, "Email already exists.");

        var password = GeneratePassword(dto.Name);
        var supplier = SupplierMapper.ToEntity(dto, BCrypt.Net.BCrypt.HashPassword(password));

        await _dao.AddAsync(supplier);
        await _dao.SaveAsync();

        try { await _email.SendVendorCredentialsAsync(supplier.Email, supplier.Name, password); }
        catch (Exception ex) { Console.WriteLine($"[Email] {ex.Message}"); }

        return (SupplierMapper.ToDto(supplier), null);
    }

    public async Task<bool> UpdateAsync(int id, UpdateSupplierDto dto)
    {
        var supplier = await _dao.GetByIdAsync(id);
        if (supplier is null) return false;

        // FIX S1: Email uniqueness on update (exclude self)
        if (!string.Equals(supplier.Email, dto.Email, StringComparison.OrdinalIgnoreCase)
            && await _dao.EmailExistsAsync(dto.Email))
            throw new InvalidOperationException("Email is already in use by another supplier.");

        SupplierMapper.ApplyUpdate(dto, supplier);
        await _dao.SaveAsync();
        return true;
    }

    public async Task<bool> ActivateAsync(int id)
    {
        var supplier = await _dao.GetByIdAsync(id);
        if (supplier is null) return false;
        supplier.IsActive = true;
        await _dao.SaveAsync();
        return true;
    }

    public async Task<bool> DeactivateAsync(int id)
    {
        var supplier = await _dao.GetByIdAsync(id);
        if (supplier is null) return false;
        supplier.IsActive = false;
        await _dao.SaveAsync();
        return true;
    }

    public async Task<(bool Success, string? Error)> GrantPortalAccessAsync(int id)
    {
        var supplier = await _dao.GetByIdAsync(id);
        if (supplier is null) return (false, null);

        var password = GeneratePassword(supplier.Name);
        supplier.PasswordHash = BCrypt.Net.BCrypt.HashPassword(password);
        supplier.MustChangePassword = true;
        await _dao.SaveAsync();

        try { await _email.SendVendorCredentialsAsync(supplier.Email, supplier.Name, password); }
        catch (Exception ex) { Console.WriteLine($"[Email] {ex.Message}"); }

        return (true, null);
    }

    public async Task<bool> RevokePortalAccessAsync(int id)
    {
        var supplier = await _dao.GetByIdAsync(id);
        if (supplier is null) return false;
        supplier.PasswordHash = null;
        await _dao.SaveAsync();
        return true;
    }

    public async Task<bool> DeleteAsync(int id)
        => await _dao.DeleteAsync(id);

    // FIX S2: Use Random.Shared — thread-safe, no per-call allocation
    private static string GeneratePassword(string name)
    {
        var part = new string(name.Where(char.IsLetter).Take(6).ToArray());
        return $"{part}@{Random.Shared.Next(1000, 9999)}";
    }

    public async Task<(bool Success, string? Error)> AssignProductAsync(int vendorId, int productId)
    {
        var supplier = await _dao.GetByIdAsync(vendorId);
        if (supplier is null) return (false, "Vendor not found.");

        var product = await _context.Products.FindAsync(productId);
        if (product is null) return (false, "Product not found.");

        product.SupplierId = vendorId;
        await _context.SaveChangesAsync();
        return (true, null);
    }

    public async Task<(bool Success, string? Error)> UnassignProductAsync(int productId, int fallbackVendorId)
    {
        var product = await _context.Products.FindAsync(productId);
        if (product is null) return (false, "Product not found.");

        if (product.SupplierId == fallbackVendorId)
            return (false, "Product is already assigned to the fallback vendor.");

        var fallback = await _dao.GetByIdAsync(fallbackVendorId);
        if (fallback is null) return (false, "Fallback vendor not found.");

        product.SupplierId = fallbackVendorId;
        await _context.SaveChangesAsync();
        return (true, null);
    }
}
