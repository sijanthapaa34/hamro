using WeatherAPI.DTOs;

namespace WeatherAPI.Services;

public interface ICustomerService
{
    Task<IEnumerable<CustomerDto>> GetAllAsync();
    Task<CustomerDto?> GetByIdAsync(int id);
    Task<CustomerDetailDto?> GetDetailAsync(int id);
    Task<IEnumerable<object>> GetOrdersAsync(int customerId);
    Task<int> GetCountAsync();
    Task<CustomerDto> CreateAsync(CreateCustomerDto dto);
    Task<bool> UpdateAsync(int id, UpdateCustomerDto dto);
    Task<bool> DeleteAsync(int id);
}
