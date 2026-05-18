namespace WeatherAPI.DAOs;

/// <summary>Data-access contract for Customer persistence.</summary>
public interface ICustomerDao
{
    Task<IEnumerable<Customer>> GetAllAsync();
    Task<Customer?> GetByIdAsync(int id);
    Task<Customer?> GetDetailAsync(int id);
    Task<IEnumerable<Order>> GetOrdersAsync(int customerId);
    Task<int> CountAsync();
    Task AddAsync(Customer customer);
    Task SaveAsync();
    Task<bool> DeleteAsync(int id);
}
