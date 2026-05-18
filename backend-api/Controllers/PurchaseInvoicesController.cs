using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using WeatherAPI.DTOs;

[ApiController]
[Route("api/[controller]")]
public class PurchaseInvoicesController : ControllerBase
{
    private readonly AppDbContext _context;
    public PurchaseInvoicesController(AppDbContext context) => _context = context;

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var invoices = await _context.PurchaseInvoices
            .Include(pi => pi.Supplier)
            .Include(pi => pi.Items).ThenInclude(i => i.Product)
            .Select(pi => new PurchaseInvoiceDto
            {
                Id = pi.Id, InvoiceDate = pi.InvoiceDate, SupplierId = pi.SupplierId,
                SupplierName = pi.Supplier.Name, TotalAmount = pi.TotalAmount, Notes = pi.Notes,
                Items = pi.Items.Select(i => new PurchaseInvoiceItemDto
                {
                    Id = i.Id, ProductId = i.ProductId, ProductName = i.Product.Name,
                    Quantity = i.Quantity, UnitCost = i.UnitCost
                }).ToList()
            }).ToListAsync();
        return Ok(invoices);
    }

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id)
    {
        var pi = await _context.PurchaseInvoices
            .Include(p => p.Supplier)
            .Include(p => p.Items).ThenInclude(i => i.Product)
            .FirstOrDefaultAsync(p => p.Id == id);
        if (pi == null) return NotFound();

        return Ok(new PurchaseInvoiceDto
        {
            Id = pi.Id, InvoiceDate = pi.InvoiceDate, SupplierId = pi.SupplierId,
            SupplierName = pi.Supplier.Name, TotalAmount = pi.TotalAmount, Notes = pi.Notes,
            Items = pi.Items.Select(i => new PurchaseInvoiceItemDto
            {
                Id = i.Id, ProductId = i.ProductId, ProductName = i.Product.Name,
                Quantity = i.Quantity, UnitCost = i.UnitCost
            }).ToList()
        });
    }

    [HttpPost]
    public async Task<IActionResult> Create(CreatePurchaseInvoiceDto dto)
    {
        // FIX #9: Validate supplier exists
        var supplierExists = await _context.Suppliers.AnyAsync(s => s.Id == dto.SupplierId);
        if (!supplierExists) return BadRequest(new { message = "Supplier not found." });

        var invoice = new PurchaseInvoice
        {
            InvoiceDate = dto.InvoiceDate,
            SupplierId = dto.SupplierId,
            Notes = dto.Notes,
            Items = dto.Items.Select(i => new PurchaseInvoiceItem
            {
                ProductId = i.ProductId, Quantity = i.Quantity, UnitCost = i.UnitCost
            }).ToList()
        };

        invoice.TotalAmount = invoice.Items.Sum(i => i.Quantity * i.UnitCost);

        // Update stock quantities
        foreach (var item in dto.Items)
        {
            var product = await _context.Products.FindAsync(item.ProductId);
            if (product != null) product.StockQty += item.Quantity;
        }

        _context.PurchaseInvoices.Add(invoice);
        await _context.SaveChangesAsync();

        return CreatedAtAction(nameof(GetById), new { id = invoice.Id }, new { id = invoice.Id, totalAmount = invoice.TotalAmount });
    }

    // FIX #8: PUT update endpoint
    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(int id, CreatePurchaseInvoiceDto dto)
    {
        var invoice = await _context.PurchaseInvoices
            .Include(pi => pi.Items)
            .FirstOrDefaultAsync(pi => pi.Id == id);
        if (invoice == null) return NotFound();

        var supplierExists = await _context.Suppliers.AnyAsync(s => s.Id == dto.SupplierId);
        if (!supplierExists) return BadRequest(new { message = "Supplier not found." });

        // Reverse old stock quantities
        foreach (var oldItem in invoice.Items)
        {
            var product = await _context.Products.FindAsync(oldItem.ProductId);
            if (product != null) product.StockQty -= oldItem.Quantity;
        }

        // Apply new values
        invoice.InvoiceDate = dto.InvoiceDate;
        invoice.SupplierId = dto.SupplierId;
        invoice.Notes = dto.Notes;
        invoice.Items = dto.Items.Select(i => new PurchaseInvoiceItem
        {
            PurchaseInvoiceId = id,
            ProductId = i.ProductId,
            Quantity = i.Quantity,
            UnitCost = i.UnitCost
        }).ToList();
        invoice.TotalAmount = invoice.Items.Sum(i => i.Quantity * i.UnitCost);

        // Apply new stock quantities
        foreach (var newItem in dto.Items)
        {
            var product = await _context.Products.FindAsync(newItem.ProductId);
            if (product != null) product.StockQty += newItem.Quantity;
        }

        await _context.SaveChangesAsync();
        return NoContent();
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        var invoice = await _context.PurchaseInvoices
            .Include(pi => pi.Items)
            .FirstOrDefaultAsync(pi => pi.Id == id);
        if (invoice == null) return NotFound();

        // FIX #7: Reverse stock quantities when deleting a purchase invoice
        foreach (var item in invoice.Items)
        {
            var product = await _context.Products.FindAsync(item.ProductId);
            if (product != null)
            {
                product.StockQty -= item.Quantity;
                if (product.StockQty < 0) product.StockQty = 0;
            }
        }

        _context.PurchaseInvoices.Remove(invoice);
        await _context.SaveChangesAsync();
        return NoContent();
    }
}
