using WeatherAPI.DAOs;
using WeatherAPI.DTOs;
using WeatherAPI.Mappers;

namespace WeatherAPI.Services;

public class OrderService : IOrderService
{
    private readonly IOrderDao _dao;
    public OrderService(IOrderDao dao) => _dao = dao;

    public async Task<IEnumerable<OrderDto>> GetAllAsync()
    {
        var orders = await _dao.GetAllAsync();
        return orders.Select(OrderMapper.ToDto);
    }

    public async Task<OrderDetailDto?> GetByIdAsync(int id)
    {
        var order = await _dao.GetWithDetailsAsync(id);
        return order is null ? null : OrderMapper.ToDetailDto(order);
    }

    public async Task<IEnumerable<OrderWithDetailsDto>> GetAllWithDetailsAsync()
    {
        var orders = await _dao.GetAllWithDetailsAsync();
        return orders.Select(OrderMapper.ToWithDetailsDto);
    }

    public async Task<OrderDto> CreateAsync(CreateOrderDto dto)
    {
        var order = OrderMapper.ToEntity(dto);
        await _dao.AddAsync(order);
        await _dao.SaveAsync();
        return OrderMapper.ToDto(order);
    }

    public async Task<bool> UpdateAsync(int id, UpdateOrderDto dto)
    {
        var order = await _dao.GetWithDetailsAsync(id);
        if (order is null) return false;

        OrderMapper.ApplyUpdate(dto, order);

        order.OrderItems.Clear();
        if (dto.Items is not null)
        {
            foreach (var i in dto.Items)
                order.OrderItems.Add(new OrderItem
                {
                    OrderId = id,
                    ProductId = i.ProductId,
                    Quantity = i.Quantity,
                    UnitPrice = i.UnitPrice
                });
        }

        await _dao.SaveAsync();
        return true;
    }

    public async Task<bool> DeleteAsync(int id)
        => await _dao.DeleteAsync(id);
}
