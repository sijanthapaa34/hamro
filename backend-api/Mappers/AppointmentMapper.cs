using WeatherAPI.DTOs;

namespace WeatherAPI.Mappers;

public static class AppointmentMapper
{
    /// <summary>Maps an Appointment entity (with navigations loaded) to AppointmentDto.</summary>
    public static AppointmentDto ToDto(Appointment a) => new()
    {
        Id = a.Id,
        AppointmentDate = a.AppointmentDate,
        AppointmentTime = a.AppointmentTime,
        EstimatedDuration = a.EstimatedDuration,
        ServiceBay = a.ServiceBay,
        AssignedTechnicianId = a.AssignedTechnicianId,
        AssignedTechnicianName = a.AssignedTechnicianName,
        Priority = a.Priority,
        ServiceType = a.ServiceType,
        SpecificComplaint = a.SpecificComplaint,
        WarningLights = a.WarningLights,
        HasNoiseVibration = a.HasNoiseVibration,
        IsBreakdownEmergency = a.IsBreakdownEmergency,
        InspectionAreas = a.InspectionAreas,
        WaitingAtGarage = a.WaitingAtGarage,
        PickupRequired = a.PickupRequired,
        DeliveryRequired = a.DeliveryRequired,
        PickupAddress = a.PickupAddress,
        PreferredPickupTime = a.PreferredPickupTime,
        EstimatedCost = a.EstimatedCost,
        DiagnosisFee = a.DiagnosisFee,
        ApprovalThreshold = a.ApprovalThreshold,
        PaymentMethodPreference = a.PaymentMethodPreference,
        PreferredContactMethod = a.PreferredContactMethod,
        CurrentOdometer = a.CurrentOdometer,
        FuelLevel = a.FuelLevel,
        InternalNotes = a.InternalNotes,
        PartsRequired = a.PartsRequired,
        QueueNumber = a.QueueNumber,
        Status = a.Status,
        Notes = a.Notes,
        CustomerId = a.CustomerId,
        CustomerName = a.Customer != null
            ? a.Customer.FirstName + " " + a.Customer.LastName
            : null,
        CustomerPhone = a.Customer?.Phone,
        CustomerEmail = a.Customer?.Email,
        VehicleId = a.VehicleId,
        VehicleNumber = a.Vehicle?.VehicleNumber,
        VehicleVin = a.Vehicle?.VinNumber,
        CreatedAt = a.CreatedAt
    };

    /// <summary>Maps CreateAppointmentDto to a new Appointment entity.</summary>
    public static Appointment ToEntity(CreateAppointmentDto dto, int queueNumber) => new()
    {
        AppointmentDate = dto.AppointmentDate,
        AppointmentTime = dto.AppointmentTime,
        EstimatedDuration = dto.EstimatedDuration,
        ServiceBay = dto.ServiceBay,
        AssignedTechnicianId = dto.AssignedTechnicianId,
        AssignedTechnicianName = dto.AssignedTechnicianName,
        Priority = dto.Priority,
        ServiceType = dto.ServiceType,
        SpecificComplaint = dto.SpecificComplaint,
        WarningLights = dto.WarningLights,
        HasNoiseVibration = dto.HasNoiseVibration,
        IsBreakdownEmergency = dto.IsBreakdownEmergency,
        InspectionAreas = dto.InspectionAreas,
        WaitingAtGarage = dto.WaitingAtGarage,
        PickupRequired = dto.PickupRequired,
        DeliveryRequired = dto.DeliveryRequired,
        PickupAddress = dto.PickupAddress,
        PreferredPickupTime = dto.PreferredPickupTime,
        EstimatedCost = dto.EstimatedCost,
        DiagnosisFee = dto.DiagnosisFee,
        ApprovalThreshold = dto.ApprovalThreshold,
        PaymentMethodPreference = dto.PaymentMethodPreference,
        PreferredContactMethod = dto.PreferredContactMethod,
        CurrentOdometer = dto.CurrentOdometer,
        FuelLevel = dto.FuelLevel,
        Notes = dto.Notes,
        CustomerId = dto.CustomerId,
        VehicleId = dto.VehicleId,
        QueueNumber = queueNumber
    };

    /// <summary>Applies UpdateAppointmentDto fields onto an existing Appointment entity.</summary>
    public static void ApplyUpdate(UpdateAppointmentDto dto, Appointment a)
    {
        a.AppointmentDate = dto.AppointmentDate;
        a.AppointmentTime = dto.AppointmentTime;
        a.EstimatedDuration = dto.EstimatedDuration;
        a.ServiceBay = dto.ServiceBay;
        a.AssignedTechnicianId = dto.AssignedTechnicianId;
        a.AssignedTechnicianName = dto.AssignedTechnicianName;
        a.Priority = dto.Priority;
        a.ServiceType = dto.ServiceType;
        a.SpecificComplaint = dto.SpecificComplaint;
        a.WarningLights = dto.WarningLights;
        a.HasNoiseVibration = dto.HasNoiseVibration;
        a.IsBreakdownEmergency = dto.IsBreakdownEmergency;
        a.InspectionAreas = dto.InspectionAreas;
        a.WaitingAtGarage = dto.WaitingAtGarage;
        a.PickupRequired = dto.PickupRequired;
        a.DeliveryRequired = dto.DeliveryRequired;
        a.PickupAddress = dto.PickupAddress;
        a.PreferredPickupTime = dto.PreferredPickupTime;
        a.EstimatedCost = dto.EstimatedCost;
        a.DiagnosisFee = dto.DiagnosisFee;
        a.ApprovalThreshold = dto.ApprovalThreshold;
        a.PaymentMethodPreference = dto.PaymentMethodPreference;
        a.PreferredContactMethod = dto.PreferredContactMethod;
        a.CurrentOdometer = dto.CurrentOdometer;
        a.FuelLevel = dto.FuelLevel;
        a.InternalNotes = dto.InternalNotes;
        a.PartsRequired = dto.PartsRequired;
        a.Status = dto.Status;
        a.Notes = dto.Notes;
        a.VehicleId = dto.VehicleId;
    }
}
