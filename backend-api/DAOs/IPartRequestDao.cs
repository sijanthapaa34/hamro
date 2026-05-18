namespace WeatherAPI.DAOs;

public interface IPartRequestDao
{
    Task<IEnumerable<PartRequest>> GetAllAsync();
    Task<PartRequest?> GetByIdAsync(int id);
    Task<IEnumerable<PartRequest>> GetByCustomerAsync(int customerId);
    Task AddAsync(PartRequest partRequest);
    Task SaveAsync();
    Task<bool> DeleteAsync(int id);
}
