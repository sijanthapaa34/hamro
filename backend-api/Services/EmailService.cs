using MailKit.Net.Smtp;
using MailKit.Security;
using MimeKit;
using Microsoft.Extensions.Options;

public class SmtpOptions
{
    public string Host { get; set; } = string.Empty;
    public int Port { get; set; } = 587;
    public string Username { get; set; } = string.Empty;
    public string Password { get; set; } = string.Empty;
    public string FromName { get; set; } = "Sangrila Garage";
    public string FromEmail { get; set; } = string.Empty;
}

public interface IEmailService
{
    Task SendOtpAsync(string toEmail, string toName, string otp, string purpose);
    Task SendInvoiceEmailAsync(string toEmail, string toName, string invoiceNumber, decimal total);
    Task SendVendorCredentialsAsync(string toEmail, string toName, string password);
    Task SendStaffCredentialsAsync(string toEmail, string toName, string role, string password);
}

public class EmailService : IEmailService
{
    private readonly SmtpOptions _smtp;

    public EmailService(IOptions<SmtpOptions> opts) => _smtp = opts.Value;

    public async Task SendOtpAsync(string toEmail, string toName, string otp, string purpose)
    {
        var subject = purpose == "forgot-password"
            ? "Sangrila Garage — Password Reset OTP"
            : "Sangrila Garage — Email Verification OTP";

        var body = $@"
<div style='font-family:Arial,sans-serif;max-width:480px;margin:auto;border:1px solid #e5e7eb;border-radius:10px;overflow:hidden'>
  <div style='background:#1e3a5f;padding:24px;text-align:center'>
    <h2 style='color:#fff;margin:0'>Sangrila Garage</h2>
  </div>
  <div style='padding:32px'>
    <p style='font-size:16px'>Hi <strong>{toName}</strong>,</p>
    <p>{(purpose == "forgot-password" ? "You requested a password reset." : "Please verify your email address.")}</p>
    <p>Your one-time code is:</p>
    <div style='text-align:center;margin:24px 0'>
      <span style='font-size:36px;font-weight:700;letter-spacing:10px;color:#2563eb;background:#eff6ff;padding:12px 24px;border-radius:8px'>{otp}</span>
    </div>
    <p style='color:#6b7280;font-size:13px'>This code expires in <strong>10 minutes</strong>. Do not share it with anyone.</p>
  </div>
  <div style='background:#f9fafb;padding:16px;text-align:center;font-size:12px;color:#9ca3af'>
    &copy; {DateTime.UtcNow.Year} Sangrila Garage. All rights reserved.
  </div>
</div>";

        await SendAsync(toEmail, toName, subject, body);
    }

    public async Task SendInvoiceEmailAsync(string toEmail, string toName, string invoiceNumber, decimal total)
    {
        var subject = $"Sangrila Garage — Invoice {invoiceNumber}";
        var body = $@"
<div style='font-family:Arial,sans-serif;max-width:480px;margin:auto;border:1px solid #e5e7eb;border-radius:10px;overflow:hidden'>
  <div style='background:#1e3a5f;padding:24px;text-align:center'>
    <h2 style='color:#fff;margin:0'>Sangrila Garage</h2>
  </div>
  <div style='padding:32px'>
    <p>Hi <strong>{toName}</strong>,</p>
    <p>Your invoice <strong>{invoiceNumber}</strong> has been generated.</p>
    <p style='font-size:20px'>Total: <strong>£{total:F2}</strong></p>
    <p style='color:#6b7280;font-size:13px'>Please log in to your account to view the full invoice and pay online.</p>
  </div>
  <div style='background:#f9fafb;padding:16px;text-align:center;font-size:12px;color:#9ca3af'>
    &copy; {DateTime.UtcNow.Year} Sangrila Garage. All rights reserved.
  </div>
</div>";

        await SendAsync(toEmail, toName, subject, body);
    }

    public async Task SendStaffCredentialsAsync(string toEmail, string toName, string role, string password)
    {
        var subject = "Sangrila Garage — Your Staff Account Credentials";
        var body = $@"
<div style='font-family:Arial,sans-serif;max-width:480px;margin:auto;border:1px solid #e5e7eb;border-radius:10px;overflow:hidden'>
  <div style='background:#1e3a5f;padding:24px;text-align:center'>
    <h2 style='color:#fff;margin:0'>Sangrila Garage</h2>
  </div>
  <div style='padding:32px'>
    <p>Hi <strong>{toName}</strong>,</p>
    <p>Your staff account has been created with the role <strong>{role}</strong>. Use the credentials below to log in.</p>
    <div style='background:#f9fafb;border:1px solid #e5e7eb;border-radius:8px;padding:16px;margin:20px 0'>
      <p style='margin:0 0 8px'><strong>Login URL:</strong> <a href='http://localhost:5173/login'>Sangrila Garage Portal</a></p>
      <p style='margin:0 0 8px'><strong>Email:</strong> {toEmail}</p>
      <p style='margin:0'><strong>Temporary Password:</strong> <span style='font-size:18px;font-weight:700;color:#2563eb;letter-spacing:2px'>{password}</span></p>
    </div>
    <div style='background:#fef3c7;border:1px solid #fde68a;border-radius:8px;padding:12px 16px;margin-top:8px'>
      <p style='margin:0;color:#92400e;font-size:13px'>⚠️ <strong>Important:</strong> You will be required to change this password on your first login. Please keep your credentials secure.</p>
    </div>
  </div>
  <div style='background:#f9fafb;padding:16px;text-align:center;font-size:12px;color:#9ca3af'>
    &copy; {DateTime.UtcNow.Year} Sangrila Garage. All rights reserved.
  </div>
</div>";
        await SendAsync(toEmail, toName, subject, body);
    }

    public async Task SendVendorCredentialsAsync(string toEmail, string toName, string password)
    {
        var subject = "Sangrila Garage — Your Vendor Portal Access";
        var body = $@"
<div style='font-family:Arial,sans-serif;max-width:480px;margin:auto;border:1px solid #e5e7eb;border-radius:10px;overflow:hidden'>
  <div style='background:#1e3a5f;padding:24px;text-align:center'>
    <h2 style='color:#fff;margin:0'>Sangrila Garage</h2>
  </div>
  <div style='padding:32px'>
    <p>Hi <strong>{toName}</strong>,</p>
    <p>Your vendor portal account has been created. Use the credentials below to log in.</p>
    <div style='background:#f9fafb;border:1px solid #e5e7eb;border-radius:8px;padding:16px;margin:20px 0'>
      <p style='margin:0 0 6px'><strong>Email:</strong> {toEmail}</p>
      <p style='margin:0'><strong>Password:</strong> {password}</p>
    </div>
    <p style='color:#6b7280;font-size:13px'>Please change your password after your first login.</p>
  </div>
  <div style='background:#f9fafb;padding:16px;text-align:center;font-size:12px;color:#9ca3af'>
    &copy; {DateTime.UtcNow.Year} Sangrila Garage. All rights reserved.
  </div>
</div>";
        await SendAsync(toEmail, toName, subject, body);
    }

    private async Task SendAsync(string toEmail, string toName, string subject, string htmlBody)
    {
        var message = new MimeMessage();
        message.From.Add(new MailboxAddress(_smtp.FromName, _smtp.FromEmail));
        message.To.Add(new MailboxAddress(toName, toEmail));
        message.Subject = subject;
        message.Body = new TextPart("html") { Text = htmlBody };

        using var client = new SmtpClient();
        await client.ConnectAsync(_smtp.Host, _smtp.Port, SecureSocketOptions.StartTls);
        await client.AuthenticateAsync(_smtp.Username, _smtp.Password);
        await client.SendAsync(message);
        await client.DisconnectAsync(true);
    }
}
