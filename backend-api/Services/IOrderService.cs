using WeatherAPI.DTOs;

namespace WeatherAPI.Services;

public interface IOrderService
{
    Task<IEnumerable<OrderDto>> GetAllAsync();
    Task<OrderDetailDto?> GetByIdAsync(int id);
    Task<IEnumerable<OrderWithDetailsDto>> GetAllWithDetailsAsync();
    Task<OrderDto> CreateAsync(CreateOrderDto dto);
    Task<bool> UpdateAsync(int id, UpdateOrderDto dto);
    Task<bool> DeleteAsync(int id);
}
