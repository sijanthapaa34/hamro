using WeatherAPI.DTOs;

namespace WeatherAPI.Services;

public interface ISupplierService
{
    Task<IEnumerable<SupplierDto>> GetAllAsync();
    Task<SupplierDto?> GetByIdAsync(int id);
    Task<IEnumerable<SupplierWithProductsDto>> GetAllWithProductsAsync();
    Task<(SupplierDto Dto, string? Error)> CreateAsync(CreateSupplierDto dto);
    Task<bool> UpdateAsync(int id, UpdateSupplierDto dto);
    Task<bool> ActivateAsync(int id);
    Task<bool> DeactivateAsync(int id);
    Task<(bool Success, string? Error)> GrantPortalAccessAsync(int id);
    Task<bool> RevokePortalAccessAsync(int id);
    Task<bool> DeleteAsync(int id);
    Task<(bool Success, string? Error)> AssignProductAsync(int vendorId, int productId);
    Task<(bool Success, string? Error)> UnassignProductAsync(int productId, int fallbackVendorId);
}
