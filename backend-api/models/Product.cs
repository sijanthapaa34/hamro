public class Product
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string SKU { get; set; } = string.Empty;
    public decimal Price { get; set; }
    public decimal? CostPrice { get; set; }       // buying/purchase price
    public int StockQty { get; set; }
    public int MinStockQty { get; set; } = 5;     // low-stock threshold
    public string? Brand { get; set; }             // manufacturer / brand
    public string? Unit { get; set; }              // pcs, set, litre, kg, etc.
    public string? Description { get; set; }       // internal notes / spec

    public int CategoryId { get; set; }
    public Category Category { get; set; } = null!;

    public int SupplierId { get; set; }
    public Supplier Supplier { get; set; } = null!;

    public ICollection<OrderItem> OrderItems { get; set; } = new List<OrderItem>();

    public string? PhotoPaths { get; set; }
}
