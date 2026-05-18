namespace WeatherAPI.DAOs;

public interface ICategoryDao
{
    Task<IEnumerable<Category>> GetAllAsync();
    Task<Category?> GetByIdAsync(int id);
    Task AddAsync(Category category);
    Task SaveAsync();
    Task<bool> DeleteAsync(int id);
}
