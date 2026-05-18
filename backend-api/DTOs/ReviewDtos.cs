using System.ComponentModel.DataAnnotations;

namespace WeatherAPI.DTOs;

public class CreateReviewDto
{
    [Required, Range(1, 5)] public int Rating { get; set; }
    public string? Comment { get; set; }
    [Required] public int CustomerId { get; set; }
}

public class ReviewDto
{
    public int Id { get; set; }
    public int Rating { get; set; }
    public string? Comment { get; set; }
    public int CustomerId { get; set; }
    public string? CustomerName { get; set; }
    public DateTime CreatedAt { get; set; }
}
