using Microsoft.EntityFrameworkCore;
using WeatherAPI.DAOs;
using WeatherAPI.DTOs;
using WeatherAPI.Mappers;

namespace WeatherAPI.Services;

public class ProductService : IProductService
{
    private readonly IProductDao _dao;
    private readonly AppDbContext _context;

    public ProductService(IProductDao dao, AppDbContext context)
    {
        _dao = dao;
        _context = context;
    }

    public async Task<IEnumerable<ProductDto>> GetAllAsync()
    {
        var products = await _dao.GetAllAsync();
        return products.Select(ProductMapper.ToDto);
    }

    public async Task<ProductDto?> GetByIdAsync(int id)
    {
        var product = await _dao.GetByIdAsync(id);
        return product is null ? null : ProductMapper.ToDto(product);
    }

    public async Task<IEnumerable<object>> GetAllWithDetailsAsync()
    {
        var products = await _dao.GetAllWithDetailsAsync();
        return products.Select(p => (object)new
        {
            p.Id, p.Name, p.SKU, p.Price, p.StockQty,
            Category = new CategoryDto { Id = p.Category.Id, Name = p.Category.Name },
            Supplier = new SupplierDto
            {
                Id = p.Supplier.Id, Name = p.Supplier.Name,
                Email = p.Supplier.Email, Phone = p.Supplier.Phone
            },
            Photos = ProductMapper.ToDto(p).Photos
        });
    }

    public async Task<(ProductDto? Dto, string? Error)> CreateAsync(CreateProductDto dto)
    {
        // FIX P1: SKU uniqueness check
        if (await _context.Products.AnyAsync(p => p.SKU == dto.SKU))
            return (null, $"SKU '{dto.SKU}' is already in use.");

        // FIX P2: Validate FK references exist
        if (!await _context.Categories.AnyAsync(c => c.Id == dto.CategoryId))
            return (null, "Category not found.");
        if (!await _context.Suppliers.AnyAsync(s => s.Id == dto.SupplierId))
            return (null, "Supplier not found.");

        var product = ProductMapper.ToEntity(dto);
        await _dao.AddAsync(product);
        await _dao.SaveAsync();
        return (ProductMapper.ToDto(product), null);
    }

    // Keep old interface signature — throws on error
    async Task<ProductDto> IProductService.CreateAsync(CreateProductDto dto)
    {
        var (result, error) = await CreateAsync(dto);
        if (error is not null) throw new InvalidOperationException(error);
        return result!;
    }

    public async Task<(bool Success, string? Error)> UpdateAsync(int id, UpdateProductDto dto)
    {
        var product = await _dao.GetByIdAsync(id);
        if (product is null) return (false, null);

        // FIX P1: SKU uniqueness on update (exclude self)
        if (!string.Equals(product.SKU, dto.SKU, StringComparison.OrdinalIgnoreCase)
            && await _context.Products.AnyAsync(p => p.SKU == dto.SKU && p.Id != id))
            return (false, $"SKU '{dto.SKU}' is already in use.");

        // FIX P2: Validate FK references exist
        if (!await _context.Categories.AnyAsync(c => c.Id == dto.CategoryId))
            return (false, "Category not found.");
        if (!await _context.Suppliers.AnyAsync(s => s.Id == dto.SupplierId))
            return (false, "Supplier not found.");

        ProductMapper.ApplyUpdate(dto, product);
        await _dao.SaveAsync();
        return (true, null);
    }

    // Keep old interface signature
    async Task<bool> IProductService.UpdateAsync(int id, UpdateProductDto dto)
    {
        var (success, error) = await UpdateAsync(id, dto);
        if (error is not null) throw new InvalidOperationException(error);
        return success;
    }

    public async Task<(bool Success, string? Error)> DeleteAsync(int id)
    {
        // FIX P3: Guard against deleting a product with existing order items
        var hasOrders = await _context.OrderItems.AnyAsync(oi => oi.ProductId == id);
        if (hasOrders)
            return (false, "Cannot delete a product that has existing order history.");

        var deleted = await _dao.DeleteAsync(id);
        return (deleted, null);
    }

    // Keep old interface signature
    async Task<bool> IProductService.DeleteAsync(int id)
    {
        var (success, error) = await DeleteAsync(id);
        if (error is not null) throw new InvalidOperationException(error);
        return success;
    }
}
