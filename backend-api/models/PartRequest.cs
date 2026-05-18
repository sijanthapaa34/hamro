using System.ComponentModel.DataAnnotations;

public class PartRequest
{
    public int Id { get; set; }

    [Required]
    public string PartName { get; set; } = string.Empty;
    public string? PartCategory { get; set; }
    public string? PreferredBrand { get; set; }
    public int Quantity { get; set; } = 1;

    public int? VehicleId { get; set; }
    public Vehicle? Vehicle { get; set; }
    public string? PlateNumber { get; set; }
    public string? VehicleMake { get; set; }
    public string? VehicleModel { get; set; }
    public int? VehicleYear { get; set; }

    public string? Description { get; set; }
    public string? PhotoPaths { get; set; }

    public string Urgency { get; set; } = "Normal";
    public bool NeedsInstallation { get; set; }
    public string? FulfillmentMethod { get; set; }
    public DateTime? PreferredAppointmentDate { get; set; }

    public string Status { get; set; } = "Submitted";

    public int CustomerId { get; set; }
    public Customer Customer { get; set; } = null!;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
