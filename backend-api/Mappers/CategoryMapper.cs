using WeatherAPI.DTOs;

namespace WeatherAPI.Mappers;

public static class CategoryMapper
{
    public static CategoryDto ToDto(Category c) => new()
    {
        Id = c.Id,
        Name = c.Name
    };

    public static Category ToEntity(CreateCategoryDto dto) => new()
    {
        Name = dto.Name
    };

    public static void ApplyUpdate(UpdateCategoryDto dto, Category c)
    {
        c.Name = dto.Name;
    }
}
