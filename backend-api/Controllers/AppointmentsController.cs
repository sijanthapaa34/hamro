using Microsoft.AspNetCore.Mvc;
using WeatherAPI.DTOs;
using WeatherAPI.Services;

[ApiController]
[Route("api/[controller]")]
public class AppointmentsController : ControllerBase
{
    private readonly IAppointmentService _service;

    public AppointmentsController(IAppointmentService service)
    {
        _service = service;
    }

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

    /// <summary>
    /// Returns technicians available at the given date+time slot.
    /// Call this when the customer picks a date/time so the UI can show a dropdown.
    /// Query: GET api/appointments/available-technicians?date=2026-05-20&amp;time=10:00
    /// </summary>
    [HttpGet("available-technicians")]
    public async Task<IActionResult> AvailableTechnicians([FromQuery] DateTime date, [FromQuery] string? time)
        => Ok(await _service.GetAvailableTechniciansAsync(date, time));

    [HttpPost]
    public async Task<IActionResult> Create(CreateAppointmentDto dto)
    {
        var (id, queueNumber, conflict) = await _service.CreateAsync(dto);
        if (conflict is not null)
            return Conflict(new { message = conflict });

        return CreatedAtAction(nameof(GetById), new { id }, new { id, queueNumber });
    }

    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(int id, UpdateAppointmentDto dto)
    {
        var (success, conflict) = await _service.UpdateAsync(id, dto);
        if (conflict is not null)
            return Conflict(new { message = conflict });

        return success ? NoContent() : NotFound();
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        var deleted = await _service.DeleteAsync(id);
        return deleted ? NoContent() : NotFound();
    }
}
