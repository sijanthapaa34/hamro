using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

[ApiController]
[Route("api/vehicle-makes")]
public class VehicleMakesController : ControllerBase
{
    private readonly AppDbContext _context;
    public VehicleMakesController(AppDbContext context) => _context = context;

    // GET api/vehicle-makes — all makes (active and inactive) for admin management
    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var makes = await _context.VehicleMakes
            .OrderBy(m => m.Name)
            .Select(m => new
            {
                m.Id,
                m.Name,
                m.IsActive,
                Models = string.IsNullOrEmpty(m.Models)
                    ? new List<string>()
                    : m.Models.Split(',', StringSplitOptions.RemoveEmptyEntries)
                              .Select(x => x.Trim())
                              .OrderBy(x => x)
                              .ToList()
            })
            .ToListAsync();
        return Ok(makes);
    }

    // GET api/vehicle-makes/{id}
    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id)
    {
        var make = await _context.VehicleMakes.FindAsync(id);
        if (make == null) return NotFound();
        return Ok(new
        {
            make.Id, make.Name, make.IsActive,
            Models = string.IsNullOrEmpty(make.Models)
                ? new List<string>()
                : make.Models.Split(',', StringSplitOptions.RemoveEmptyEntries)
                             .Select(x => x.Trim()).ToList()
        });
    }

    // POST api/vehicle-makes — staff/admin creates a make
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateVehicleMakeDto dto)
    {
        // If an inactive record with the same name exists, reactivate it instead of blocking
        var existing = await _context.VehicleMakes
            .FirstOrDefaultAsync(m => m.Name.ToLower() == dto.Name.ToLower());

        if (existing != null)
        {
            if (existing.IsActive)
                return BadRequest(new { message = "Make already exists." });

            // Reactivate the soft-deleted make
            existing.IsActive = true;
            if (dto.Models != null && dto.Models.Count > 0)
                existing.Models = string.Join(",", dto.Models.Select(m => m.Trim()).Where(m => m.Length > 0));
            await _context.SaveChangesAsync();
            return Ok(new { existing.Id, existing.Name, reactivated = true });
        }

        var make = new VehicleMake
        {
            Name = dto.Name.Trim(),
            Models = dto.Models != null
                ? string.Join(",", dto.Models.Select(m => m.Trim()).Where(m => m.Length > 0))
                : null
        };
        _context.VehicleMakes.Add(make);
        await _context.SaveChangesAsync();
        return CreatedAtAction(nameof(GetById), new { id = make.Id }, new { make.Id, make.Name });
    }

    // PUT api/vehicle-makes/{id} — update name or replace model list
    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateVehicleMakeDto dto)
    {
        var make = await _context.VehicleMakes.FindAsync(id);
        if (make == null) return NotFound();

        make.Name = dto.Name.Trim();
        make.IsActive = dto.IsActive;
        make.Models = dto.Models != null
            ? string.Join(",", dto.Models.Select(m => m.Trim()).Where(m => m.Length > 0))
            : make.Models;

        await _context.SaveChangesAsync();
        return NoContent();
    }

    // POST api/vehicle-makes/{id}/models — add a single model to an existing make
    [HttpPost("{id:int}/models")]
    public async Task<IActionResult> AddModel(int id, [FromBody] AddVehicleModelDto dto)
    {
        var make = await _context.VehicleMakes.FindAsync(id);
        if (make == null) return NotFound();

        var existing = string.IsNullOrEmpty(make.Models)
            ? new List<string>()
            : make.Models.Split(',', StringSplitOptions.RemoveEmptyEntries)
                         .Select(x => x.Trim()).ToList();

        var modelName = dto.ModelName.Trim();
        if (existing.Any(m => m.ToLower() == modelName.ToLower()))
            return BadRequest(new { message = "Model already exists for this make." });

        existing.Add(modelName);
        make.Models = string.Join(",", existing);
        await _context.SaveChangesAsync();

        return Ok(new { message = $"Model '{modelName}' added to {make.Name}.", models = existing });
    }

    // DELETE api/vehicle-makes/{id}/models/{modelName} — remove a model
    [HttpDelete("{id:int}/models/{modelName}")]
    public async Task<IActionResult> RemoveModel(int id, string modelName)
    {
        var make = await _context.VehicleMakes.FindAsync(id);
        if (make == null) return NotFound();

        var existing = string.IsNullOrEmpty(make.Models)
            ? new List<string>()
            : make.Models.Split(',', StringSplitOptions.RemoveEmptyEntries)
                         .Select(x => x.Trim()).ToList();

        existing.RemoveAll(m => m.ToLower() == modelName.ToLower());
        make.Models = string.Join(",", existing);
        await _context.SaveChangesAsync();

        return Ok(new { message = $"Model '{modelName}' removed.", models = existing });
    }

    // DELETE api/vehicle-makes/{id}
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        var make = await _context.VehicleMakes.FindAsync(id);
        if (make == null) return NotFound();
        make.IsActive = false;   // soft delete
        await _context.SaveChangesAsync();
        return NoContent();
    }
}

// ── DTOs ─────────────────────────────────────────────────────────────────────
public class CreateVehicleMakeDto
{
    public string Name { get; set; } = string.Empty;
    public List<string>? Models { get; set; }
}

public class UpdateVehicleMakeDto
{
    public string Name { get; set; } = string.Empty;
    public bool IsActive { get; set; } = true;
    public List<string>? Models { get; set; }
}

public class AddVehicleModelDto
{
    public string ModelName { get; set; } = string.Empty;
}
