using WeatherAPI.DTOs;

namespace WeatherAPI.Mappers;

public static class CustomerMapper
{
    /// <summary>Maps a Customer entity to CustomerDto.</summary>
    public static CustomerDto ToDto(Customer c) => new()
    {
        Id = c.Id,
        FirstName = c.FirstName,
        LastName = c.LastName,
        Email = c.Email,
        Phone = c.Phone,
        Address = c.Address,
        ProfilePhoto = c.ProfilePhoto,
        CreatedAt = c.CreatedAt
    };

    /// <summary>Maps a Customer entity (with navigations) to CustomerDetailDto.</summary>
    public static CustomerDetailDto ToDetailDto(Customer c) => new()
    {
        Id = c.Id,
        FirstName = c.FirstName,
        LastName = c.LastName,
        Email = c.Email,
        Phone = c.Phone,
        Address = c.Address,
        ProfilePhoto = c.ProfilePhoto,
        CreatedAt = c.CreatedAt,
        Vehicles = c.Vehicles.Select(VehicleMapper.ToDto).ToList(),
        Orders = c.Orders.Select(o => new OrderDto
        {
            Id = o.Id,
            OrderDate = o.OrderDate,
            Status = o.Status,
            CustomerId = o.CustomerId,
            ItemCount = o.OrderItems.Count
        }).ToList()
    };

    /// <summary>Maps CreateCustomerDto to a new Customer entity.</summary>
    public static Customer ToEntity(CreateCustomerDto dto) => new()
    {
        FirstName = dto.FirstName,
        LastName = dto.LastName,
        Email = dto.Email,
        Phone = dto.Phone,
        Address = dto.Address
    };

    /// <summary>Applies UpdateCustomerDto fields onto an existing Customer entity.</summary>
    public static void ApplyUpdate(UpdateCustomerDto dto, Customer c)
    {
        c.FirstName = dto.FirstName;
        c.LastName = dto.LastName;
        c.Email = dto.Email;
        c.Phone = dto.Phone;
        c.Address = dto.Address;
    }
}
