using WeatherAPI.DTOs;

namespace WeatherAPI.Mappers;

public static class PartRequestMapper
{
    public static PartRequestDto ToDto(PartRequest pr) => new()
    {
        Id = pr.Id,
        PartName = pr.PartName,
        PartCategory = pr.PartCategory,
        PreferredBrand = pr.PreferredBrand,
        Quantity = pr.Quantity,
        VehicleId = pr.VehicleId,
        VehicleNumber = pr.Vehicle?.VehicleNumber,
        PlateNumber = pr.PlateNumber,
        VehicleMake = pr.VehicleMake ?? pr.Vehicle?.Make,
        VehicleModel = pr.VehicleModel ?? pr.Vehicle?.Model,
        VehicleYear = pr.VehicleYear ?? pr.Vehicle?.Year,
        Description = pr.Description,
        Photos = string.IsNullOrEmpty(pr.PhotoPaths)
            ? new List<string>()
            : pr.PhotoPaths.Split(',', StringSplitOptions.RemoveEmptyEntries).ToList(),
        Urgency = pr.Urgency,
        NeedsInstallation = pr.NeedsInstallation,
        FulfillmentMethod = pr.FulfillmentMethod,
        PreferredAppointmentDate = pr.PreferredAppointmentDate,
        Status = pr.Status,
        CustomerId = pr.CustomerId,
        CustomerName = pr.Customer is null
            ? null
            : pr.Customer.FirstName + " " + pr.Customer.LastName,
        CreatedAt = pr.CreatedAt
    };

    public static PartRequest ToEntity(CreatePartRequestDto dto, Vehicle? vehicle) => new()
    {
        PartName = dto.PartName,
        PartCategory = dto.PartCategory,
        PreferredBrand = dto.PreferredBrand,
        Quantity = dto.Quantity,
        VehicleId = dto.VehicleId,
        PlateNumber = dto.PlateNumber ?? vehicle?.VehicleNumber,
        VehicleMake = dto.VehicleMake ?? vehicle?.Make,
        VehicleModel = dto.VehicleModel ?? vehicle?.Model,
        VehicleYear = dto.VehicleYear ?? vehicle?.Year,
        Description = dto.Description,
        Urgency = dto.Urgency,
        NeedsInstallation = dto.NeedsInstallation,
        FulfillmentMethod = dto.FulfillmentMethod,
        PreferredAppointmentDate = dto.PreferredAppointmentDate,
        CustomerId = dto.CustomerId
    };
}
