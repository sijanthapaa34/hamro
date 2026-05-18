public class ExternalServicesOptions
{
    // eSewa merchant credentials
    public string MerchantId { get; set; } = string.Empty;      // product_code
    public string MerchantName { get; set; } = string.Empty;
    public string SecretKey { get; set; } = string.Empty;

    // eSewa endpoints
    public string PaymentApiUrl { get; set; } = string.Empty;   // form POST target
    public string SuccessUrl { get; set; } = string.Empty;
    public string FailureUrl { get; set; } = string.Empty;

    // Legacy / misc
    public string ApiKey { get; set; } = string.Empty;
    public int TimeoutSeconds { get; set; } = 30;
}
