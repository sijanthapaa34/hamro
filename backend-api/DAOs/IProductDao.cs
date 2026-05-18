namespace WeatherAPI.DAOs;

public interface IProductDao
{
    Task<IEnumerable<Product>> GetAllAsync();
    Task<Product?> GetByIdAsync(int id);
    Task<Product?> GetWithDetailsAsync(int id);
    Task<IEnumerable<Product>> GetAllWithDetailsAsync();
    Task AddAsync(Product product);
    Task SaveAsync();
    Task<bool> DeleteAsync(int id);
}
