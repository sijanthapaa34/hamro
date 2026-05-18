using System.ComponentModel.DataAnnotations;

public class SaleInvoice
{
    public int Id { get; set; }
    public string InvoiceNumber { get; set; } = string.Empty;
    public DateTime InvoiceDate { get; set; } = DateTime.UtcNow;

    public int CustomerId { get; set; }
    public Customer Customer { get; set; } = null!;

    public int OrderId { get; set; }
    public Order Order { get; set; } = null!;

    public decimal SubTotal { get; set; }
    public decimal DiscountAmount { get; set; } = 0;
    public decimal TaxAmount { get; set; } = 0;
    public decimal TotalAmount { get; set; }

    public string PaymentStatus { get; set; } = "Paid";
    public decimal CreditAmount { get; set; } = 0;
    public DateTime? CreditDueDate { get; set; }

    public int LoyaltyPointsEarned { get; set; } = 0;
    public int LoyaltyPointsUsed { get; set; } = 0;

    public string? Notes { get; set; }
    public bool EmailSent { get; set; } = false;
    public DateTime? EmailSentAt { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
