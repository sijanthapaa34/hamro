using WeatherAPI.DTOs;

namespace WeatherAPI.Mappers;

public static class OrderMapper
{
    public static OrderDto ToDto(Order o) => new()
    {
        Id = o.Id,
        OrderDate = o.OrderDate,
        Status = o.Status,
        CustomerId = o.CustomerId,
        ItemCount = o.OrderItems?.Count ?? 0
    };

    public static OrderDetailDto ToDetailDto(Order o) => new()
    {
        Id = o.Id,
        OrderDate = o.OrderDate,
        Status = o.Status,
        CustomerId = o.CustomerId,
        OrderItems = o.OrderItems?.Select(oi => new OrderItemSummaryDto
        {
            ProductId = oi.ProductId,
            ProductName = oi.Product?.Name ?? string.Empty,
            Quantity = oi.Quantity,
            UnitPrice = oi.UnitPrice
        }).ToList() ?? new()
    };

    public static OrderWithDetailsDto ToWithDetailsDto(Order o) => new()
    {
        Id = o.Id,
        OrderDate = o.OrderDate,
        Status = o.Status,
        Notes = o.Notes,
        Customer = o.Customer is null ? null : new CustomerDto
        {
            Id = o.Customer.Id,
            FirstName = o.Customer.FirstName,
            LastName = o.Customer.LastName,
            Email = o.Customer.Email,
            Phone = o.Customer.Phone
        },
        OrderItems = o.OrderItems?.Select(oi => new OrderItemSummaryDto
        {
            ProductId = oi.ProductId,
            ProductName = oi.Product?.Name ?? string.Empty,
            Quantity = oi.Quantity,
            UnitPrice = oi.UnitPrice
        }).ToList() ?? new()
    };

    public static Order ToEntity(CreateOrderDto dto) => new()
    {
        OrderDate = dto.OrderDate,
        Status = dto.Status,
        Notes = dto.Notes,
        CustomerId = dto.CustomerId,
        OrderItems = dto.Items?.Select(i => new OrderItem
        {
            ProductId = i.ProductId,
            Quantity = i.Quantity,
            UnitPrice = i.UnitPrice
        }).ToList() ?? new()
    };

    public static void ApplyUpdate(UpdateOrderDto dto, Order o)
    {
        o.OrderDate = dto.OrderDate;
        o.Status = dto.Status;
        o.Notes = dto.Notes;
        o.CustomerId = dto.CustomerId;
    }
}
