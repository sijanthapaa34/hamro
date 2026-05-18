using System.ComponentModel.DataAnnotations;

namespace WeatherAPI.DTOs;

public class AvailableTechnicianDto
{
    public int Id { get; set; }
    public string FullName { get; set; } = string.Empty;
    public string Role { get; set; } = string.Empty;
    public string? Phone { get; set; }
    /// <summary>How many appointments this technician already has on the requested date (for display).</summary>
    public int AppointmentsOnDate { get; set; }
}

public class CreateAppointmentDto
{
    // FIX C12: Prevent booking in the past
    [Required]
    public DateTime AppointmentDate
    {
        get => _appointmentDate;
        set => _appointmentDate = value.Date < DateTime.UtcNow.Date
            ? throw new ArgumentException("Appointment date cannot be in the past.")
            : value;
    }
    private DateTime _appointmentDate;
    public string? AppointmentTime { get; set; }
    public string? EstimatedDuration { get; set; }
    public string? ServiceBay { get; set; }
    public string? AssignedTechnicianId { get; set; }
    public string? AssignedTechnicianName { get; set; }
    public string Priority { get; set; } = "Normal";

    [Required] public string ServiceType { get; set; } = string.Empty;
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

    public string? Notes { get; set; }
    [Required] public int CustomerId { get; set; }
    public int? VehicleId { get; set; }
}

public class UpdateAppointmentDto
{
    [Required] public DateTime AppointmentDate { get; set; }
    public string? AppointmentTime { get; set; }
    public string? EstimatedDuration { get; set; }
    public string? ServiceBay { get; set; }
    public string? AssignedTechnicianId { get; set; }
    public string? AssignedTechnicianName { get; set; }
    public string Priority { get; set; } = "Normal";

    [Required] public string ServiceType { get; set; } = string.Empty;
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

    // Internal (staff/admin only)
    public string? InternalNotes { get; set; }
    public string? PartsRequired { get; set; }

    public string Status { get; set; } = "Pending";
    public string? Notes { get; set; }
    public int? VehicleId { get; set; }
}

public class AppointmentDto
{
    public int Id { get; set; }
    public DateTime AppointmentDate { get; set; }
    public string? AppointmentTime { get; set; }
    public string? EstimatedDuration { get; set; }
    public string? ServiceBay { get; set; }
    public string? AssignedTechnicianId { get; set; }
    public string? AssignedTechnicianName { get; set; }
    public string Priority { get; set; } = "Normal";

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

    public string Status { get; set; } = string.Empty;
    public string? Notes { get; set; }

    public int CustomerId { get; set; }
    public string? CustomerName { get; set; }
    public string? CustomerPhone { get; set; }
    public string? CustomerEmail { get; set; }
    public int? VehicleId { get; set; }
    public string? VehicleNumber { get; set; }
    public string? VehicleVin { get; set; }
    public DateTime CreatedAt { get; set; }
}
