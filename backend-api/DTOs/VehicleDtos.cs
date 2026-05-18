using System.ComponentModel.DataAnnotations;

namespace WeatherAPI.DTOs;

public class CreateVehicleDto
{
    [Required] public string VehicleNumber { get; set; } = string.Empty;
    public string? VinNumber { get; set; }
    public string? EngineNumber { get; set; }

    [Required] public string Make { get; set; } = string.Empty;
    [Required] public string Model { get; set; } = string.Empty;
    public string? Variant { get; set; }
    public int? Year { get; set; }

    public string? Color { get; set; }
    public string? VehicleType { get; set; }
    public string? FuelType { get; set; }
    public string? Transmission { get; set; }
    public string? DriveType { get; set; }
    public string? BodyNumber { get; set; }
    public int? Odometer { get; set; }

    [Required] public int CustomerId { get; set; }
}

public class UpdateVehicleDto
{
    [Required] public string VehicleNumber { get; set; } = string.Empty;
    public string? VinNumber { get; set; }
    public string? EngineNumber { get; set; }

    [Required] public string Make { get; set; } = string.Empty;
    [Required] public string Model { get; set; } = string.Empty;
    public string? Variant { get; set; }
    public int? Year { get; set; }

    public string? Color { get; set; }
    public string? VehicleType { get; set; }
    public string? FuelType { get; set; }
    public string? Transmission { get; set; }
    public string? DriveType { get; set; }
    public string? BodyNumber { get; set; }
    public int? Odometer { get; set; }
}

public class VehicleDto
{
    public int Id { get; set; }
    public string VehicleNumber { get; set; } = string.Empty;
    public string? VinNumber { get; set; }
    public string? EngineNumber { get; set; }

    public string Make { get; set; } = string.Empty;
    public string Model { get; set; } = string.Empty;
    public string? Variant { get; set; }
    public int? Year { get; set; }

    public string? Color { get; set; }
    public string? VehicleType { get; set; }
    public string? FuelType { get; set; }
    public string? Transmission { get; set; }
    public string? DriveType { get; set; }
    public string? BodyNumber { get; set; }
    public int? Odometer { get; set; }

    public int CustomerId { get; set; }
    public List<string> Photos { get; set; } = new();
}
