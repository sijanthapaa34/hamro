using Microsoft.EntityFrameworkCore;
using WeatherAPI.DAOs;
using WeatherAPI.DTOs;
using WeatherAPI.Mappers;

namespace WeatherAPI.Services;

public class CategoryService : ICategoryService
{
    private readonly ICategoryDao _dao;
    private readonly AppDbContext _context;

    public CategoryService(ICategoryDao dao, AppDbContext context)
    {
        _dao = dao;
        _context = context;
    }

    public async Task<IEnumerable<CategoryDto>> GetAllAsync()
    {
        var categories = await _dao.GetAllAsync();
        return categories.Select(CategoryMapper.ToDto);
    }

    public async Task<CategoryDto?> GetByIdAsync(int id)
    {
        var category = await _dao.GetByIdAsync(id);
        return category is null ? null : CategoryMapper.ToDto(category);
    }

    public async Task<CategoryDto> CreateAsync(CreateCategoryDto dto)
    {
        // FIX CA1: Duplicate name check
        if (await _context.Categories.AnyAsync(c => c.Name.ToLower() == dto.Name.ToLower()))
            throw new InvalidOperationException($"Category '{dto.Name}' already exists.");

        var category = CategoryMapper.ToEntity(dto);
        await _dao.AddAsync(category);
        await _dao.SaveAsync();
        return CategoryMapper.ToDto(category);
    }

    public async Task<bool> UpdateAsync(int id, UpdateCategoryDto dto)
    {
        var category = await _dao.GetByIdAsync(id);
        if (category is null) return false;

        // FIX CA1: Duplicate name check on update (exclude self)
        if (!string.Equals(category.Name, dto.Name, StringComparison.OrdinalIgnoreCase)
            && await _context.Categories.AnyAsync(c => c.Name.ToLower() == dto.Name.ToLower() && c.Id != id))
            throw new InvalidOperationException($"Category '{dto.Name}' already exists.");

        CategoryMapper.ApplyUpdate(dto, category);
        await _dao.SaveAsync();
        return true;
    }

    public async Task<bool> DeleteAsync(int id)
    {
        // FIX CA2: Guard against deleting a category that has products
        var hasProducts = await _context.Products.AnyAsync(p => p.CategoryId == id);
        if (hasProducts)
            throw new InvalidOperationException("Cannot delete a category that has products assigned to it.");

        return await _dao.DeleteAsync(id);
    }
}
