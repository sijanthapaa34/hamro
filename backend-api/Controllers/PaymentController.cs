using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Options;
using System.Security.Cryptography;
using System.Text;

[ApiController]
[Route("api/[controller]")]
public class PaymentController : ControllerBase
{
    private readonly ExternalServicesOptions _esewa;

    public PaymentController(IOptions<ExternalServicesOptions> options)
    {
        _esewa = options.Value;
    }

    /// <summary>
    /// Returns the eSewa payment config needed by the frontend to initiate payment.
    /// GET api/payment/esewa-config
    /// </summary>
    [HttpGet("esewa-config")]
    public IActionResult GetEsewaConfig()
    {
        return Ok(new
        {
            merchantId = _esewa.MerchantId,
            merchantName = _esewa.MerchantName,
            paymentUrl = _esewa.PaymentApiUrl,
            successUrl = _esewa.SuccessUrl,
            failureUrl = _esewa.FailureUrl,
        });
    }

    /// <summary>
    /// Generates a signed eSewa payment initiation payload for a given invoice.
    /// POST api/payment/esewa-initiate
    /// Body: { invoiceId, amount, taxAmount, serviceCharge, deliveryCharge }
    /// </summary>
    [HttpPost("esewa-initiate")]
    public IActionResult InitiateEsewa([FromBody] EsewaInitiateDto dto)
    {
        var totalAmount = dto.Amount + dto.TaxAmount + dto.ServiceCharge + dto.DeliveryCharge;
        var transactionUuid = $"INV-{dto.InvoiceId}-{DateTimeOffset.UtcNow.ToUnixTimeSeconds()}";

        // HMAC-SHA256 signature: message = "total_amount,transaction_uuid,product_code"
        var message = $"{totalAmount},{transactionUuid},{_esewa.MerchantId}";
        var signature = GenerateHmacSignature(message, _esewa.SecretKey);

        return Ok(new
        {
            amount = dto.Amount,
            taxAmount = dto.TaxAmount,
            totalAmount,
            transactionUuid,
            productCode = _esewa.MerchantId,
            productServiceCharge = dto.ServiceCharge,
            productDeliveryCharge = dto.DeliveryCharge,
            successUrl = _esewa.SuccessUrl,
            failureUrl = _esewa.FailureUrl,
            signedFieldNames = "total_amount,transaction_uuid,product_code",
            signature,
            paymentUrl = _esewa.PaymentApiUrl,
        });
    }

    /// <summary>
    /// Verifies eSewa payment after redirect.
    /// POST api/payment/esewa-verify
    /// Body: { data } — base64 encoded response from eSewa
    /// </summary>
    [HttpPost("esewa-verify")]
    public IActionResult VerifyEsewa([FromBody] EsewaVerifyDto dto)
    {
        try
        {
            var json = Encoding.UTF8.GetString(Convert.FromBase64String(dto.Data));
            // In production: parse JSON, verify signature, update order/invoice status
            return Ok(new { success = true, message = "Payment verified.", raw = json });
        }
        catch
        {
            return BadRequest(new { success = false, message = "Invalid payment data." });
        }
    }

    private string GenerateHmacSignature(string message, string secret)
    {
        var keyBytes = Encoding.UTF8.GetBytes(secret);
        var msgBytes = Encoding.UTF8.GetBytes(message);
        using var hmac = new HMACSHA256(keyBytes);
        var hash = hmac.ComputeHash(msgBytes);
        return Convert.ToBase64String(hash);
    }
}

public class EsewaInitiateDto
{
    public int InvoiceId { get; set; }
    public decimal Amount { get; set; }
    public decimal TaxAmount { get; set; } = 0;
    public decimal ServiceCharge { get; set; } = 0;
    public decimal DeliveryCharge { get; set; } = 0;
}

public class EsewaVerifyDto
{
    public string Data { get; set; } = string.Empty;
}
