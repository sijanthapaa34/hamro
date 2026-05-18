using Microsoft.EntityFrameworkCore;
using WeatherAPI.DAOs;
using WeatherAPI.DTOs;
using WeatherAPI.Mappers;

namespace WeatherAPI.Services;

public class ReviewService : IReviewService
{
    private readonly IReviewDao _dao;
    private readonly AppDbContext _context;

    public ReviewService(IReviewDao dao, AppDbContext context)
    {
        _dao = dao;
        _context = context;
    }

    public async Task<IEnumerable<ReviewDto>> GetAllAsync()
    {
        var reviews = await _dao.GetAllAsync();
        return reviews.Select(ReviewMapper.ToDto);
    }

    public async Task<IEnumerable<ReviewDto>> GetByCustomerAsync(int customerId)
    {
        var reviews = await _dao.GetByCustomerAsync(customerId);
        return reviews.Select(ReviewMapper.ToDto);
    }

    public async Task<(ReviewDto? Dto, string? Error)> CreateAsync(CreateReviewDto dto)
    {
        // FIX C6: Validate customer exists
        var customerExists = await _context.Customers.AnyAsync(c => c.Id == dto.CustomerId);
        if (!customerExists)
            return (null, "Customer not found.");

        // FIX C7: One review per customer
        var alreadyReviewed = await _context.Reviews.AnyAsync(r => r.CustomerId == dto.CustomerId);
        if (alreadyReviewed)
            return (null, "Customer has already submitted a review.");

        var review = ReviewMapper.ToEntity(dto);
        await _dao.AddAsync(review);
        await _dao.SaveAsync();
        return (ReviewMapper.ToDto(review), null);
    }

    // Keep old interface signature
    async Task<ReviewDto> IReviewService.CreateAsync(CreateReviewDto dto)
    {
        var (result, error) = await CreateAsync(dto);
        if (error is not null) throw new InvalidOperationException(error);
        return result!;
    }

    public async Task<bool> DeleteAsync(int id)
        => await _dao.DeleteAsync(id);
}
