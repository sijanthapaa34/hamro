using WeatherAPI.DTOs;

namespace WeatherAPI.Mappers;

public static class ReviewMapper
{
    public static ReviewDto ToDto(Review r) => new()
    {
        Id = r.Id,
        Rating = r.Rating,
        Comment = r.Comment,
        CustomerId = r.CustomerId,
        CustomerName = r.Customer is null
            ? null
            : r.Customer.FirstName + " " + r.Customer.LastName,
        CreatedAt = r.CreatedAt
    };

    public static Review ToEntity(CreateReviewDto dto) => new()
    {
        Rating = dto.Rating,
        Comment = dto.Comment,
        CustomerId = dto.CustomerId
    };
}
