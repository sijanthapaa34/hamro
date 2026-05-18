namespace WeatherAPI.DAOs;

public interface ISupplierDao
{
    Task<IEnumerable<Supplier>> GetAllAsync();
    Task<Supplier?> GetByIdAsync(int id);
    Task<bool> EmailExistsAsync(string email);
    Task AddAsync(Supplier supplier);
    Task SaveAsync();
    Task<bool> DeleteAsync(int id);
}
