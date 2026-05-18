namespace WeatherAPI.DAOs;

/// <summary>Data-access contract for Vehicle persistence.</summary>
public interface IVehicleDao
{
    Task<IEnumerable<Vehicle>> GetAllAsync();
    Task<Vehicle?> GetByIdAsync(int id);
    Task<IEnumerable<Vehicle>> GetByCustomerAsync(int customerId);
    Task<IEnumerable<object>> SearchAsync(string query);
    Task AddAsync(Vehicle vehicle);
    Task SaveAsync();
    Task<bool> DeleteAsync(int id);
}
