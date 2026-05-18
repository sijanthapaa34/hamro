using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

[ApiController]
[Route("api/[controller]")]
public class DashboardController : ControllerBase
{
    private readonly AppDbContext _context;
    public DashboardController(AppDbContext context) => _context = context;

    [HttpGet("summary")]
    public async Task<IActionResult> Summary()
    {
        // FIX #6: Use SaleInvoices.TotalAmount for actual revenue (accounts for discounts, tax, loyalty)
        var totalRevenue = await _context.SaleInvoices.SumAsync(si => (decimal?)si.TotalAmount) ?? 0m;

        var result = new
        {
            totalCategories = await _context.Categories.CountAsync(),
            totalSuppliers = await _context.Suppliers.CountAsync(),
            totalProducts = await _context.Products.CountAsync(),
            totalCustomers = await _context.Customers.CountAsync(),
            totalOrders = await _context.Orders.CountAsync(),
            totalStaff = await _context.Staff.CountAsync(),
            totalRevenue,
            lowStockProducts = await _context.Products.CountAsync(p => p.StockQty < 10)
        };
        return Ok(result);
    }

    // Financial reports: daily, monthly, yearly
    [HttpGet("financial-report")]
    public async Task<IActionResult> FinancialReport([FromQuery] string period = "daily", [FromQuery] DateTime? date = null)
    {
        var targetDate = date ?? DateTime.UtcNow;

        IQueryable<Order> query = _context.Orders.Include(o => o.OrderItems);

        if (period == "daily")
            query = query.Where(o => o.OrderDate.Date == targetDate.Date);
        else if (period == "monthly")
            query = query.Where(o => o.OrderDate.Month == targetDate.Month && o.OrderDate.Year == targetDate.Year);
        else if (period == "yearly")
            query = query.Where(o => o.OrderDate.Year == targetDate.Year);

        var orders = await query.Include(o => o.OrderItems).ToListAsync();

        var totalSales = orders.Sum(o => o.OrderItems.Sum(oi => oi.UnitPrice * oi.Quantity));
        var totalOrders = orders.Count;

        // Purchase costs for the same period
        IQueryable<PurchaseInvoice> purchaseQuery = _context.PurchaseInvoices;
        if (period == "daily")
            purchaseQuery = purchaseQuery.Where(p => p.InvoiceDate.Date == targetDate.Date);
        else if (period == "monthly")
            purchaseQuery = purchaseQuery.Where(p => p.InvoiceDate.Month == targetDate.Month && p.InvoiceDate.Year == targetDate.Year);
        else if (period == "yearly")
            purchaseQuery = purchaseQuery.Where(p => p.InvoiceDate.Year == targetDate.Year);

        var totalPurchases = await purchaseQuery.SumAsync(p => p.TotalAmount);

        return Ok(new
        {
            period,
            date = targetDate.ToString("yyyy-MM-dd"),
            totalSales,
            totalOrders,
            totalPurchases,
            profit = totalSales - totalPurchases
        });
    }

    // Low stock alert (parts below 10 units)
    [HttpGet("low-stock")]
    public async Task<IActionResult> LowStock()
    {
        var products = await _context.Products
            .Where(p => p.StockQty < 10)
            .Select(p => new { p.Id, p.Name, p.SKU, p.StockQty, p.Price })
            .ToListAsync();
        return Ok(products);
    }

    // Customer search: by name, phone, ID, or vehicle number
    [HttpGet("customer-search")]
    public async Task<IActionResult> CustomerSearch([FromQuery] string q)
    {
        if (string.IsNullOrWhiteSpace(q)) return BadRequest("Search query required.");

        var isNumeric = int.TryParse(q, out var numericId);

        var customers = await _context.Customers
            .Include(c => c.Vehicles)
            .Where(c =>
                (isNumeric && c.Id == numericId) ||
                c.FirstName.Contains(q) ||
                c.LastName.Contains(q) ||
                (c.Phone != null && c.Phone.Contains(q)) ||
                c.Vehicles.Any(v => v.VehicleNumber.Contains(q))
            )
            .Select(c => new
            {
                c.Id,
                Name = c.FirstName + " " + c.LastName,
                c.Email, c.Phone, c.Address,
                Vehicles = c.Vehicles.Select(v => new { v.Id, v.VehicleNumber, v.Make, v.Model }).ToList()
            })
            .Take(20)
            .ToListAsync();

        return Ok(customers);
    }

    // Top spenders
    [HttpGet("top-spenders")]
    public async Task<IActionResult> TopSpenders()
    {
        var data = await _context.Orders
            .Include(o => o.OrderItems)
            .Include(o => o.Customer)
            .GroupBy(o => new { o.CustomerId, o.Customer.FirstName, o.Customer.LastName })
            .Select(g => new
            {
                g.Key.CustomerId,
                CustomerName = g.Key.FirstName + " " + g.Key.LastName,
                TotalSpent = g.Sum(o => o.OrderItems.Sum(oi => oi.UnitPrice * oi.Quantity)),
                OrderCount = g.Count()
            })
            .OrderByDescending(x => x.TotalSpent)
            .Take(10)
            .ToListAsync();
        return Ok(data);
    }

    // Recent activity — last 10 orders + last 5 new customers
    [HttpGet("recent-activity")]
    public async Task<IActionResult> RecentActivity()
    {
        var recentOrders = await _context.Orders
            .Include(o => o.Customer)
            .Include(o => o.OrderItems)
            .OrderByDescending(o => o.OrderDate)
            .Take(8)
            .Select(o => new
            {
                type = "order",
                id = o.Id,
                description = "New order by " + o.Customer.FirstName + " " + o.Customer.LastName,
                detail = o.OrderItems.Sum(oi => oi.UnitPrice * oi.Quantity).ToString("C"),
                status = o.Status,
                time = o.OrderDate
            })
            .ToListAsync();

        var recentCustomers = await _context.Customers
            .OrderByDescending(c => c.CreatedAt)
            .Take(5)
            .Select(c => new
            {
                type = "customer",
                id = c.Id,
                description = "New customer: " + c.FirstName + " " + c.LastName,
                detail = c.Email,
                status = "New",
                time = c.CreatedAt
            })
            .ToListAsync();

        var recentAppointments = await _context.Appointments
            .Include(a => a.Customer)
            .OrderByDescending(a => a.CreatedAt)
            .Take(5)
            .Select(a => new
            {
                type = "appointment",
                id = a.Id,
                description = "Appointment: " + a.ServiceType,
                detail = a.Customer.FirstName + " " + a.Customer.LastName,
                status = a.Status,
                time = a.CreatedAt
            })
            .ToListAsync();

        // merge and sort by time, take top 15
        var combined = recentOrders
            .Cast<object>()
            .Concat(recentCustomers.Cast<object>())
            .Concat(recentAppointments.Cast<object>())
            .OrderByDescending(x => (DateTime)x.GetType().GetProperty("time")!.GetValue(x)!)
            .Take(15)
            .ToList();

        return Ok(combined);
    }

    // Pending credit customers (orders with status "Credit" older than 30 days)
    [HttpGet("pending-credits")]
    public async Task<IActionResult> PendingCredits()
    {
        var cutoff = DateTime.UtcNow.AddDays(-30);
        var data = await _context.Orders
            .Where(o => o.Status == "Credit" && o.OrderDate < cutoff)
            .Include(o => o.Customer)
            .Include(o => o.OrderItems)
            .Select(o => new
            {
                o.Id, o.OrderDate, o.Status,
                CustomerName = o.Customer.FirstName + " " + o.Customer.LastName,
                o.Customer.Email, o.Customer.Phone,
                Amount = o.OrderItems.Sum(oi => oi.UnitPrice * oi.Quantity)
            })
            .ToListAsync();
        return Ok(data);
    }
}
