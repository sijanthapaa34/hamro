using WeatherAPI.DTOs;

namespace WeatherAPI.Mappers;

public static class ProductMapper
{
    private static List<string> ParsePhotos(string? paths) =>
        string.IsNullOrEmpty(paths)
            ? new()
            : paths.Split(',', StringSplitOptions.RemoveEmptyEntries).ToList();

    public static ProductDto ToDto(Product p) => new()
    {
        Id = p.Id,
        Name = p.Name,
        SKU = p.SKU,
        Price = p.Price,
        CostPrice = p.CostPrice,
        StockQty = p.StockQty,
        MinStockQty = p.MinStockQty,
        Brand = p.Brand,
        Unit = p.Unit,
        Description = p.Description,
        CategoryId = p.CategoryId,
        SupplierId = p.SupplierId,
        Photos = ParsePhotos(p.PhotoPaths)
    };

    public static Product ToEntity(CreateProductDto dto) => new()
    {
        Name = dto.Name,
        SKU = dto.SKU,
        Price = dto.Price,
        CostPrice = dto.CostPrice,
        StockQty = dto.StockQty,
        MinStockQty = dto.MinStockQty,
        Brand = dto.Brand,
        Unit = dto.Unit,
        Description = dto.Description,
        CategoryId = dto.CategoryId,
        SupplierId = dto.SupplierId
    };

    public static void ApplyUpdate(UpdateProductDto dto, Product p)
    {
        p.Name = dto.Name;
        p.SKU = dto.SKU;
        p.Price = dto.Price;
        p.CostPrice = dto.CostPrice;
        p.StockQty = dto.StockQty;
        p.MinStockQty = dto.MinStockQty;
        p.Brand = dto.Brand;
        p.Unit = dto.Unit;
        p.Description = dto.Description;
        p.CategoryId = dto.CategoryId;
        p.SupplierId = dto.SupplierId;
    }
}
