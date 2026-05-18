using WeatherAPI.DTOs;

namespace WeatherAPI.Mappers;

public static class VehicleMapper
{
    /// <summary>Maps a Vehicle entity to VehicleDto.</summary>
    public static VehicleDto ToDto(Vehicle v) => new()
    {
        Id = v.Id,
        VehicleNumber = v.VehicleNumber,
        VinNumber = v.VinNumber,
        EngineNumber = v.EngineNumber,
        Make = v.Make,
        Model = v.Model,
        Variant = v.Variant,
        Year = v.Year,
        Color = v.Color,
        VehicleType = v.VehicleType,
        FuelType = v.FuelType,
        Transmission = v.Transmission,
        DriveType = v.DriveType,
        BodyNumber = v.BodyNumber,
        Odometer = v.Odometer,
        CustomerId = v.CustomerId,
        Photos = string.IsNullOrEmpty(v.PhotoPaths)
            ? new List<string>()
            : v.PhotoPaths.Split(',', StringSplitOptions.RemoveEmptyEntries).ToList()
    };

    /// <summary>Maps CreateVehicleDto to a new Vehicle entity.</summary>
    public static Vehicle ToEntity(CreateVehicleDto dto) => new()
    {
        VehicleNumber = dto.VehicleNumber,
        VinNumber = dto.VinNumber,
        EngineNumber = dto.EngineNumber,
        Make = dto.Make,
        Model = dto.Model,
        Variant = dto.Variant,
        Year = dto.Year,
        Color = dto.Color,
        VehicleType = dto.VehicleType,
        FuelType = dto.FuelType,
        Transmission = dto.Transmission,
        DriveType = dto.DriveType,
        BodyNumber = dto.BodyNumber,
        Odometer = dto.Odometer,
        CustomerId = dto.CustomerId
    };

    /// <summary>Applies UpdateVehicleDto fields onto an existing Vehicle entity.</summary>
    public static void ApplyUpdate(UpdateVehicleDto dto, Vehicle v)
    {
        v.VehicleNumber = dto.VehicleNumber;
        v.VinNumber = dto.VinNumber;
        v.EngineNumber = dto.EngineNumber;
        v.Make = dto.Make;
        v.Model = dto.Model;
        v.Variant = dto.Variant;
        v.Year = dto.Year;
        v.Color = dto.Color;
        v.VehicleType = dto.VehicleType;
        v.FuelType = dto.FuelType;
        v.Transmission = dto.Transmission;
        v.DriveType = dto.DriveType;
        v.BodyNumber = dto.BodyNumber;
        v.Odometer = dto.Odometer;
    }
}
