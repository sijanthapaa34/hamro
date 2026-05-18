namespace WeatherAPI.DAOs;

public interface IReviewDao
{
    Task<IEnumerable<Review>> GetAllAsync();
    Task<IEnumerable<Review>> GetByCustomerAsync(int customerId);
    Task AddAsync(Review review);
    Task SaveAsync();
    Task<bool> DeleteAsync(int id);
}
