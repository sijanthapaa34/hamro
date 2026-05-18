using System.ComponentModel.DataAnnotations;

namespace WeatherAPI.DTOs;

public class CreateProductDto
{
    [Required]
    public string Name { get; set; } = string.Empty;

    [Required]
    public string SKU { get; set; } = string.Empty;

    [Required]
    [Range(0.01, double.MaxValue, ErrorMessage = "Price must be greater than 0")]
    public decimal Price { get; set; }

    [Range(0, double.MaxValue)]
    public decimal? CostPrice { get; set; }

    public int StockQty { get; set; }

    [Range(0, int.MaxValue)]
    public int MinStockQty { get; set; } = 5;

    public string? Brand { get; set; }
    public string? Unit { get; set; }
    public string? Description { get; set; }

    [Required]
    public int CategoryId { get; set; }

    [Required]
    public int SupplierId { get; set; }
}

public class UpdateProductDto
{
    [Required]
    public string Name { get; set; } = string.Empty;

    [Required]
    public string SKU { get; set; } = string.Empty;

    [Required]
    [Range(0.01, double.MaxValue, ErrorMessage = "Price must be greater than 0")]
    public decimal Price { get; set; }

    [Range(0, double.MaxValue)]
    public decimal? CostPrice { get; set; }

    public int StockQty { get; set; }

    [Range(0, int.MaxValue)]
    public int MinStockQty { get; set; } = 5;

    public string? Brand { get; set; }
    public string? Unit { get; set; }
    public string? Description { get; set; }

    [Required]
    public int CategoryId { get; set; }

    [Required]
    public int SupplierId { get; set; }
}

public class ProductDto
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string SKU { get; set; } = string.Empty;
    public decimal Price { get; set; }
    public decimal? CostPrice { get; set; }
    public int StockQty { get; set; }
    public int MinStockQty { get; set; }
    public string? Brand { get; set; }
    public string? Unit { get; set; }
    public string? Description { get; set; }
    public int CategoryId { get; set; }
    public int SupplierId { get; set; }
    public List<string> Photos { get; set; } = new();
}

public class ProductSummaryDto
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public decimal Price { get; set; }
    public int StockQty { get; set; }
}

public class BulkPriceUpdateDto
{
    public int ProductId { get; set; }
    public decimal NewPrice { get; set; }
}
