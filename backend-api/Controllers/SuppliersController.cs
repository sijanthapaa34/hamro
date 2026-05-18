using Microsoft.AspNetCore.Mvc;
using WeatherAPI.DTOs;
using WeatherAPI.Services;

[ApiController]
[Route("api/[controller]")]
public class SuppliersController : ControllerBase
{
    private readonly ISupplierService _service;
    public SuppliersController(ISupplierService service) => _service = service;

    [HttpGet]
    public async Task<IActionResult> GetAll()
        => Ok(await _service.GetAllAsync());

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id)
    {
        var dto = await _service.GetByIdAsync(id);
        return dto is null ? NotFound() : Ok(dto);
    }

    [HttpGet("products")]
    public async Task<IActionResult> WithProducts()
        => Ok(await _service.GetAllWithProductsAsync());

    [HttpPost]
    public async Task<IActionResult> Create(CreateSupplierDto dto)
    {
        var (result, error) = await _service.CreateAsync(dto);
        if (error is not null) return BadRequest(new { message = error });
        return CreatedAtAction(nameof(GetById), new { id = result.Id }, result);
    }

    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(int id, UpdateSupplierDto dto)
    {
        try
        {
            var updated = await _service.UpdateAsync(id, dto);
            return updated ? NoContent() : NotFound();
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [HttpPatch("{id:int}/activate")]
    public async Task<IActionResult> Activate(int id)
    {
        var ok = await _service.ActivateAsync(id);
        return ok ? Ok(new { message = "Vendor activated." }) : NotFound();
    }

    [HttpPatch("{id:int}/deactivate")]
    public async Task<IActionResult> Deactivate(int id)
    {
        var ok = await _service.DeactivateAsync(id);
        return ok ? Ok(new { message = "Vendor deactivated." }) : NotFound();
    }

    [HttpPost("{id:int}/grant-portal-access")]
    public async Task<IActionResult> GrantPortalAccess(int id)
    {
        var (ok, _) = await _service.GrantPortalAccessAsync(id);
        return ok ? Ok(new { message = "Access granted. Credentials emailed." }) : NotFound();
    }

    [HttpDelete("{id:int}/revoke-portal-access")]
    public async Task<IActionResult> RevokePortalAccess(int id)
    {
        var ok = await _service.RevokePortalAccessAsync(id);
        return ok ? Ok(new { message = "Portal access revoked." }) : NotFound();
    }

    /// <summary>
    /// Assign a product (part) to this vendor.
    /// POST api/suppliers/{vendorId}/products/{productId}
    /// </summary>
    [HttpPost("{vendorId:int}/products/{productId:int}")]
    public async Task<IActionResult> AssignProduct(int vendorId, int productId)
    {
        var (ok, error) = await _service.AssignProductAsync(vendorId, productId);
        if (!ok) return error == "Vendor not found." || error == "Product not found."
            ? NotFound(new { message = error })
            : BadRequest(new { message = error });
        return Ok(new { message = "Product assigned to vendor." });
    }

    /// <summary>
    /// Reassign a product away from this vendor to a fallback vendor.
    /// DELETE api/suppliers/{vendorId}/products/{productId}?fallbackVendorId={id}
    /// </summary>
    [HttpDelete("{vendorId:int}/products/{productId:int}")]
    public async Task<IActionResult> UnassignProduct(int vendorId, int productId, [FromQuery] int fallbackVendorId)
    {
        var (ok, error) = await _service.UnassignProductAsync(productId, fallbackVendorId);
        if (!ok) return error == "Product not found." || error == "Fallback vendor not found."
            ? NotFound(new { message = error })
            : BadRequest(new { message = error });
        return Ok(new { message = "Product reassigned to fallback vendor." });
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        var deleted = await _service.DeleteAsync(id);
        return deleted ? NoContent() : NotFound();
    }
}
