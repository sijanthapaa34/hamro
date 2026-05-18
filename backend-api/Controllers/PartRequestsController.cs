using Microsoft.AspNetCore.Mvc;
using WeatherAPI.DTOs;
using WeatherAPI.Services;

[ApiController]
[Route("api/[controller]")]
public class PartRequestsController : ControllerBase
{
    private readonly IPartRequestService _service;
    public PartRequestsController(IPartRequestService service) => _service = service;

    [HttpGet]
    public async Task<IActionResult> GetAll()
        => Ok(await _service.GetAllAsync());

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id)
    {
        var dto = await _service.GetByIdAsync(id);
        return dto is null ? NotFound() : Ok(dto);
    }

    [HttpGet("by-customer/{customerId:int}")]
    public async Task<IActionResult> ByCustomer(int customerId)
        => Ok(await _service.GetByCustomerAsync(customerId));

    [HttpPost]
    public async Task<IActionResult> Create(CreatePartRequestDto dto)
    {
        try
        {
            var result = await _service.CreateAsync(dto);
            return Ok(new { id = result.Id });
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [HttpPut("{id:int}/status")]
    public async Task<IActionResult> UpdateStatus(int id, UpdatePartRequestStatusDto dto)
    {
        try
        {
            var updated = await _service.UpdateStatusAsync(id, dto);
            return updated ? NoContent() : NotFound();
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        var deleted = await _service.DeleteAsync(id);
        return deleted ? NoContent() : NotFound();
    }
}
