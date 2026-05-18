using System.ComponentModel.DataAnnotations;

namespace WeatherAPI.DTOs;

public class CreateSaleInvoiceDto
{
    [Required] public int OrderId { get; set; }
    public decimal DiscountAmount { get; set; } = 0;
    public decimal TaxAmount { get; set; } = 0;
    public int LoyaltyPointsUsed { get; set; } = 0;
    public string PaymentStatus { get; set; } = "Paid"; // Paid, Credit, Partial
    public decimal CreditAmount { get; set; } = 0;
    public DateTime? CreditDueDate { get; set; }
    public string? Notes { get; set; }
}

public class SaleInvoiceDto
{
    public int Id { get; set; }
    public string InvoiceNumber { get; set; } = string.Empty;
    public DateTime InvoiceDate { get; set; }
    public int CustomerId { get; set; }
    public string CustomerName { get; set; } = string.Empty;
    public string CustomerEmail { get; set; } = string.Empty;
    public int OrderId { get; set; }
    public decimal SubTotal { get; set; }
    public decimal DiscountAmount { get; set; }
    public decimal TaxAmount { get; set; }
    public decimal TotalAmount { get; set; }
    public string PaymentStatus { get; set; } = string.Empty;
    public decimal CreditAmount { get; set; }
    public DateTime? CreditDueDate { get; set; }
    public int LoyaltyPointsEarned { get; set; }
    public int LoyaltyPointsUsed { get; set; }
    public string? Notes { get; set; }
    public bool EmailSent { get; set; }
    public DateTime? EmailSentAt { get; set; }
    public DateTime CreatedAt { get; set; }
    public List<InvoiceLineItemDto> LineItems { get; set; } = new();
}

public class InvoiceLineItemDto
{
    public string ProductName { get; set; } = string.Empty;
    public int Quantity { get; set; }
    public decimal UnitPrice { get; set; }
    public decimal Subtotal { get; set; }
}

public class LoyaltyAccountDto
{
    public int CustomerId { get; set; }
    public string CustomerName { get; set; } = string.Empty;
    public int TotalPoints { get; set; }
    public int RedeemedPoints { get; set; }
    public int AvailablePoints { get; set; }
    public string Tier { get; set; } = string.Empty;
    public decimal DiscountPercent { get; set; }
}

public class CreditStatusDto
{
    public int InvoiceId { get; set; }
    public string InvoiceNumber { get; set; } = string.Empty;
    public string CustomerName { get; set; } = string.Empty;
    public decimal CreditAmount { get; set; }
    public DateTime? CreditDueDate { get; set; }
    public bool IsOverdue { get; set; }
    public DateTime InvoiceDate { get; set; }
}

public class LoyaltyAdjustDto
{
    /// <summary>Positive to add points, negative to deduct.</summary>
    [System.ComponentModel.DataAnnotations.Required]
    [System.ComponentModel.DataAnnotations.Range(-100000, 100000, ErrorMessage = "Points must be between -100000 and 100000.")]
    public int Points { get; set; }

    public string? Reason { get; set; }
}
