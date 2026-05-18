namespace WeatherAPI.DAOs;

public interface IStaffDao
{
    Task<IEnumerable<Staff>> GetAllAsync();
    Task<Staff?> GetByIdAsync(int id);
    Task<bool> EmailExistsAsync(string email);
    Task AddAsync(Staff staff);
    Task SaveAsync();
    Task<bool> DeleteAsync(int id);
}
