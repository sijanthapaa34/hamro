using WeatherAPI.DTOs;

namespace WeatherAPI.Services;

public interface IReviewService
{
    Task<IEnumerable<ReviewDto>> GetAllAsync();
    Task<IEnumerable<ReviewDto>> GetByCustomerAsync(int customerId);
    Task<ReviewDto> CreateAsync(CreateReviewDto dto);
    Task<bool> DeleteAsync(int id);
}
