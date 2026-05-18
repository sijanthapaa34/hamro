namespace WeatherAPI.DAOs;

public interface IOrderDao
{
    Task<IEnumerable<Order>> GetAllAsync();
    Task<Order?> GetByIdAsync(int id);
    Task<Order?> GetWithDetailsAsync(int id);
    Task<IEnumerable<Order>> GetAllWithDetailsAsync();
    Task AddAsync(Order order);
    Task SaveAsync();
    Task<bool> DeleteAsync(int id);
}
