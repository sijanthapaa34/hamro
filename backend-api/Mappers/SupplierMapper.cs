using WeatherAPI.DTOs;

namespace WeatherAPI.Mappers;

public static class SupplierMapper
{
    public static SupplierDto ToDto(Supplier s) => new()
    {
        Id = s.Id,
        Name = s.Name,
        Email = s.Email,
        Phone = s.Phone,
        Address = s.Address,
        ContactPerson = s.ContactPerson,
        IsActive = s.IsActive,
        HasPortalAccess = s.PasswordHash != null,
        MustChangePassword = s.MustChangePassword,
        CreatedAt = s.CreatedAt
    };

    public static SupplierWithProductsDto ToWithProductsDto(Supplier s) => new()
    {
        Id = s.Id,
        Name = s.Name,
        Email = s.Email,
        Phone = s.Phone,
        Products = s.Products.Select(p => new ProductSummaryDto
        {
            Id = p.Id,
            Name = p.Name,
            Price = p.Price,
            StockQty = p.StockQty
        }).ToList()
    };

    public static Supplier ToEntity(CreateSupplierDto dto, string passwordHash) => new()
    {
        Name = dto.Name,
        Email = dto.Email,
        Phone = dto.Phone,
        Address = dto.Address,
        ContactPerson = dto.ContactPerson,
        PasswordHash = passwordHash,
        MustChangePassword = true,
        IsActive = true
    };

    public static void ApplyUpdate(UpdateSupplierDto dto, Supplier s)
    {
        s.Name = dto.Name;
        s.Email = dto.Email;
        s.Phone = dto.Phone;
        s.Address = dto.Address;
        s.ContactPerson = dto.ContactPerson;
        s.IsActive = dto.IsActive;
    }
}
