using System.ComponentModel.DataAnnotations;

namespace WeatherAPI.DTOs;

public class CreatePartRequestDto
{
    [Required] public string PartName { get; set; } = string.Empty;
    public string? PartCategory { get; set; }
    public string? PreferredBrand { get; set; }
    // FIX C11: Enforce minimum quantity of 1
    [Range(1, 1000)] public int Quantity { get; set; } = 1;

    public int? VehicleId { get; set; }
    public string? PlateNumber { get; set; }
    public string? VehicleMake { get; set; }
    public string? VehicleModel { get; set; }
    public int? VehicleYear { get; set; }

    public string? Description { get; set; }

    public string Urgency { get; set; } = "Normal";
    public bool NeedsInstallation { get; set; }
    public string? FulfillmentMethod { get; set; }
    public DateTime? PreferredAppointmentDate { get; set; }

    [Required] public int CustomerId { get; set; }
}

public class UpdatePartRequestStatusDto
{
    private static readonly HashSet<string> AllowedStatuses =
        new(StringComparer.OrdinalIgnoreCase) { "Submitted", "Processing", "Fulfilled", "Cancelled" };

    private string _status = "Submitted";

    // FIX C10: Validate status values
    [Required]
    public string Status
    {
        get => _status;
        set => _status = AllowedStatuses.Contains(value)
            ? value
            : throw new ArgumentException($"Invalid status '{value}'. Allowed: {string.Join(", ", AllowedStatuses)}.");
    }
}

public class PartRequestDto
{
    public int Id { get; set; }
    public string PartName { get; set; } = string.Empty;
    public string? PartCategory { get; set; }
    public string? PreferredBrand { get; set; }
    public int Quantity { get; set; }

    public int? VehicleId { get; set; }
    public string? VehicleNumber { get; set; }
    public string? PlateNumber { get; set; }
    public string? VehicleMake { get; set; }
    public string? VehicleModel { get; set; }
    public int? VehicleYear { get; set; }

    public string? Description { get; set; }
    public List<string> Photos { get; set; } = new();

    public string Urgency { get; set; } = "Normal";
    public bool NeedsInstallation { get; set; }
    public string? FulfillmentMethod { get; set; }
    public DateTime? PreferredAppointmentDate { get; set; }

    public string Status { get; set; } = string.Empty;
    public int CustomerId { get; set; }
    public string? CustomerName { get; set; }
    public DateTime CreatedAt { get; set; }
}
