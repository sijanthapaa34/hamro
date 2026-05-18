using System.ComponentModel.DataAnnotations;

namespace WeatherAPI.DTOs;

public class CreatePurchaseInvoiceDto
{
    public DateTime InvoiceDate { get; set; } = DateTime.UtcNow;
    [Required] public int SupplierId { get; set; }
    public string? Notes { get; set; }
    [Required] public List<CreatePurchaseInvoiceItemDto> Items { get; set; } = new();
}

public class CreatePurchaseInvoiceItemDto
{
    [Required] public int ProductId { get; set; }
    [Required, Range(1, int.MaxValue)] public int Quantity { get; set; }
    [Required, Range(0.01, double.MaxValue)] public decimal UnitCost { get; set; }
}

public class PurchaseInvoiceDto
{
    public int Id { get; set; }
    public DateTime InvoiceDate { get; set; }
    public int SupplierId { get; set; }
    public string SupplierName { get; set; } = string.Empty;
    public decimal TotalAmount { get; set; }
    public string? Notes { get; set; }
    public List<PurchaseInvoiceItemDto> Items { get; set; } = new();
}

public class PurchaseInvoiceItemDto
{
    public int Id { get; set; }
    public int ProductId { get; set; }
    public string ProductName { get; set; } = string.Empty;
    public int Quantity { get; set; }
    public decimal UnitCost { get; set; }
}
