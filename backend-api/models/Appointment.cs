using System.ComponentModel.DataAnnotations;

public class Appointment
{
    public int Id { get; set; }
    public DateTime AppointmentDate { get; set; }
    public string? AppointmentTime { get; set; }
    public string? EstimatedDuration { get; set; }
    public string? ServiceBay { get; set; }
    public string? AssignedTechnicianId { get; set; }
    public string? AssignedTechnicianName { get; set; }
    public string Priority { get; set; } = "Normal";

    [Required]
    public string ServiceType { get; set; } = string.Empty;
    public string? SpecificComplaint { get; set; }
    public string? WarningLights { get; set; }
    public bool HasNoiseVibration { get; set; }
    public bool IsBreakdownEmergency { get; set; }
    public string? InspectionAreas { get; set; }

    public bool WaitingAtGarage { get; set; }
    public bool PickupRequired { get; set; }
    public bool DeliveryRequired { get; set; }
    public string? PickupAddress { get; set; }
    public string? PreferredPickupTime { get; set; }

    public decimal? EstimatedCost { get; set; }
    public decimal? DiagnosisFee { get; set; }
    public decimal? ApprovalThreshold { get; set; }
    public string? PaymentMethodPreference { get; set; }
    public string? PreferredContactMethod { get; set; }

    public int? CurrentOdometer { get; set; }
    public string? FuelLevel { get; set; }

    public string? InternalNotes { get; set; }
    public string? PartsRequired { get; set; }
    public int? QueueNumber { get; set; }

    public string Status { get; set; } = "Pending";
    public string? Notes { get; set; }

    public int CustomerId { get; set; }
    public Customer Customer { get; set; } = null!;

    public int? VehicleId { get; set; }
    public Vehicle? Vehicle { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
