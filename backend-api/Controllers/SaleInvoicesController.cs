using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using WeatherAPI.DTOs;

[ApiController]
[Route("api/[controller]")]
public class SaleInvoicesController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly IEmailService _emailService;

    public SaleInvoicesController(AppDbContext context, IEmailService emailService)
    {
        _context = context;
        _emailService = emailService;
    }

    // GET api/saleinvoices
    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var invoices = await _context.SaleInvoices
            .Include(si => si.Customer)
            .Include(si => si.Order).ThenInclude(o => o.OrderItems).ThenInclude(oi => oi.Product)
            .OrderByDescending(si => si.InvoiceDate)
            .Select(si => MapToDto(si))
            .ToListAsync();
        return Ok(invoices);
    }

    // GET api/saleinvoices/{id}
    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id)
    {
        var si = await _context.SaleInvoices
            .Include(s => s.Customer)
            .Include(s => s.Order).ThenInclude(o => o.OrderItems).ThenInclude(oi => oi.Product)
            .FirstOrDefaultAsync(s => s.Id == id);
        if (si == null) return NotFound();
        return Ok(MapToDto(si));
    }

    // GET api/saleinvoices/by-customer/{customerId}
    [HttpGet("by-customer/{customerId:int}")]
    public async Task<IActionResult> ByCustomer(int customerId)
    {
        var invoices = await _context.SaleInvoices
            .Include(si => si.Customer)
            .Include(si => si.Order).ThenInclude(o => o.OrderItems).ThenInclude(oi => oi.Product)
            .Where(si => si.CustomerId == customerId)
            .OrderByDescending(si => si.InvoiceDate)
            .Select(si => MapToDto(si))
            .ToListAsync();
        return Ok(invoices);
    }

    // GET api/saleinvoices/credits
    [HttpGet("credits")]
    public async Task<IActionResult> GetCredits()
    {
        var credits = await _context.SaleInvoices
            .Include(si => si.Customer)
            .Where(si => si.PaymentStatus == "Credit" || si.PaymentStatus == "Partial")
            .Where(si => si.CreditAmount > 0)
            .OrderBy(si => si.CreditDueDate)
            .Select(si => new CreditStatusDto
            {
                InvoiceId = si.Id,
                InvoiceNumber = si.InvoiceNumber,
                CustomerName = si.Customer.FirstName + " " + si.Customer.LastName,
                CreditAmount = si.CreditAmount,
                CreditDueDate = si.CreditDueDate,
                IsOverdue = si.CreditDueDate.HasValue && si.CreditDueDate.Value < DateTime.UtcNow,
                InvoiceDate = si.InvoiceDate
            })
            .ToListAsync();
        return Ok(credits);
    }

    // POST api/saleinvoices
    [HttpPost]
    public async Task<IActionResult> Create(CreateSaleInvoiceDto dto)
    {
        var order = await _context.Orders
            .Include(o => o.Customer)
            .Include(o => o.OrderItems).ThenInclude(oi => oi.Product)
            .FirstOrDefaultAsync(o => o.Id == dto.OrderId);

        if (order == null) return BadRequest(new { message = "Order not found." });

        // Check if invoice already exists for this order
        var existing = await _context.SaleInvoices.AnyAsync(si => si.OrderId == dto.OrderId);
        if (existing) return BadRequest(new { message = "Invoice already exists for this order." });

        // FIX #2: Validate loyalty points before redeeming
        if (dto.LoyaltyPointsUsed > 0)
        {
            var loyalty = await _context.LoyaltyAccounts
                .FirstOrDefaultAsync(la => la.CustomerId == order.CustomerId);
            var available = loyalty?.AvailablePoints ?? 0;
            if (dto.LoyaltyPointsUsed > available)
                return BadRequest(new { message = $"Insufficient loyalty points. Available: {available}, Requested: {dto.LoyaltyPointsUsed}." });
        }

        var subTotal = order.OrderItems.Sum(oi => oi.Quantity * oi.UnitPrice);

        // Loyalty discount: 1 point = £0.01 discount
        var loyaltyDiscount = dto.LoyaltyPointsUsed * 0.01m;
        var totalDiscount = dto.DiscountAmount + loyaltyDiscount;
        var total = subTotal - totalDiscount + dto.TaxAmount;

        // FIX #3: Validate CreditAmount for Partial/Credit payment status
        if ((dto.PaymentStatus == "Credit" || dto.PaymentStatus == "Partial") && dto.CreditAmount > total)
            return BadRequest(new { message = $"Credit amount ({dto.CreditAmount:F2}) cannot exceed invoice total ({total:F2})." });

        // Points earned: 1 point per £1 spent (only on the paid portion)
        var paidAmount = total - dto.CreditAmount;
        var pointsEarned = (int)Math.Floor(paidAmount);

        // Generate invoice number
        var count = await _context.SaleInvoices.CountAsync();
        var invoiceNumber = $"INV-{DateTime.UtcNow.Year}-{(count + 1):D4}";

        var invoice = new SaleInvoice
        {
            InvoiceNumber = invoiceNumber,
            InvoiceDate = DateTime.UtcNow,
            CustomerId = order.CustomerId,
            OrderId = order.Id,
            SubTotal = subTotal,
            DiscountAmount = totalDiscount,
            TaxAmount = dto.TaxAmount,
            TotalAmount = total,
            PaymentStatus = dto.PaymentStatus,
            CreditAmount = dto.CreditAmount,
            CreditDueDate = dto.CreditDueDate,
            LoyaltyPointsEarned = pointsEarned,
            LoyaltyPointsUsed = dto.LoyaltyPointsUsed,
            Notes = dto.Notes
        };

        _context.SaleInvoices.Add(invoice);

        // Update loyalty account
        var loyaltyAccount = await _context.LoyaltyAccounts
            .FirstOrDefaultAsync(la => la.CustomerId == order.CustomerId);
        if (loyaltyAccount == null)
        {
            loyaltyAccount = new LoyaltyAccount { CustomerId = order.CustomerId };
            _context.LoyaltyAccounts.Add(loyaltyAccount);
        }
        loyaltyAccount.TotalPoints += pointsEarned;
        loyaltyAccount.RedeemedPoints += dto.LoyaltyPointsUsed;
        loyaltyAccount.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();
        return CreatedAtAction(nameof(GetById), new { id = invoice.Id }, new { id = invoice.Id, invoiceNumber });
    }

    // POST api/saleinvoices/{id}/send-email
    [HttpPost("{id:int}/send-email")]
    public async Task<IActionResult> SendEmail(int id)
    {
        var invoice = await _context.SaleInvoices
            .Include(si => si.Customer)
            .FirstOrDefaultAsync(si => si.Id == id);
        if (invoice == null) return NotFound();

        // FIX #1: Actually send the email via SMTP
        try
        {
            await _emailService.SendInvoiceEmailAsync(
                invoice.Customer.Email,
                invoice.Customer.FirstName + " " + invoice.Customer.LastName,
                invoice.InvoiceNumber,
                invoice.TotalAmount);
        }
        catch (Exception ex)
        {
            Console.WriteLine($"[Email] {ex.Message}");
            return StatusCode(500, new { message = "Invoice saved but email failed to send.", error = ex.Message });
        }

        invoice.EmailSent = true;
        invoice.EmailSentAt = DateTime.UtcNow;
        await _context.SaveChangesAsync();

        return Ok(new { message = $"Invoice {invoice.InvoiceNumber} sent to {invoice.Customer.Email}" });
    }

    // PUT api/saleinvoices/{id}/settle-credit
    [HttpPut("{id:int}/settle-credit")]
    public async Task<IActionResult> SettleCredit(int id)
    {
        var invoice = await _context.SaleInvoices.FindAsync(id);
        if (invoice == null) return NotFound();

        if (invoice.CreditAmount <= 0)
            return BadRequest(new { message = "No outstanding credit on this invoice." });

        var settledAmount = invoice.CreditAmount;

        invoice.CreditAmount = 0;
        invoice.PaymentStatus = "Paid";

        // FIX #4: Award loyalty points for the now-paid credit amount
        var pointsEarned = (int)Math.Floor(settledAmount);
        if (pointsEarned > 0)
        {
            var loyalty = await _context.LoyaltyAccounts
                .FirstOrDefaultAsync(la => la.CustomerId == invoice.CustomerId);
            if (loyalty == null)
            {
                loyalty = new LoyaltyAccount { CustomerId = invoice.CustomerId };
                _context.LoyaltyAccounts.Add(loyalty);
            }
            loyalty.TotalPoints += pointsEarned;
            loyalty.UpdatedAt = DateTime.UtcNow;
            invoice.LoyaltyPointsEarned += pointsEarned;
        }

        await _context.SaveChangesAsync();
        return Ok(new { message = "Credit settled.", pointsAwarded = pointsEarned });
    }

    // DELETE api/saleinvoices/{id}
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        var invoice = await _context.SaleInvoices.FindAsync(id);
        if (invoice == null) return NotFound();

        // FIX #5: Reverse loyalty points when deleting an invoice
        if (invoice.LoyaltyPointsEarned > 0 || invoice.LoyaltyPointsUsed > 0)
        {
            var loyalty = await _context.LoyaltyAccounts
                .FirstOrDefaultAsync(la => la.CustomerId == invoice.CustomerId);
            if (loyalty != null)
            {
                loyalty.TotalPoints -= invoice.LoyaltyPointsEarned;
                loyalty.RedeemedPoints -= invoice.LoyaltyPointsUsed;
                // Clamp to zero to avoid negative values from data inconsistency
                if (loyalty.TotalPoints < 0) loyalty.TotalPoints = 0;
                if (loyalty.RedeemedPoints < 0) loyalty.RedeemedPoints = 0;
                loyalty.UpdatedAt = DateTime.UtcNow;
            }
        }

        _context.SaleInvoices.Remove(invoice);
        await _context.SaveChangesAsync();
        return NoContent();
    }

    private static SaleInvoiceDto MapToDto(SaleInvoice si) => new()
    {
        Id = si.Id,
        InvoiceNumber = si.InvoiceNumber,
        InvoiceDate = si.InvoiceDate,
        CustomerId = si.CustomerId,
        CustomerName = si.Customer.FirstName + " " + si.Customer.LastName,
        CustomerEmail = si.Customer.Email,
        OrderId = si.OrderId,
        SubTotal = si.SubTotal,
        DiscountAmount = si.DiscountAmount,
        TaxAmount = si.TaxAmount,
        TotalAmount = si.TotalAmount,
        PaymentStatus = si.PaymentStatus,
        CreditAmount = si.CreditAmount,
        CreditDueDate = si.CreditDueDate,
        LoyaltyPointsEarned = si.LoyaltyPointsEarned,
        LoyaltyPointsUsed = si.LoyaltyPointsUsed,
        Notes = si.Notes,
        EmailSent = si.EmailSent,
        EmailSentAt = si.EmailSentAt,
        CreatedAt = si.CreatedAt,
        LineItems = si.Order?.OrderItems?.Select(oi => new InvoiceLineItemDto
        {
            ProductName = oi.Product?.Name ?? "",
            Quantity = oi.Quantity,
            UnitPrice = oi.UnitPrice,
            Subtotal = oi.Quantity * oi.UnitPrice
        }).ToList() ?? new()
    };
}
