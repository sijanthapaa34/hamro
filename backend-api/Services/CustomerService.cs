using Microsoft.EntityFrameworkCore;
using WeatherAPI.DAOs;
using WeatherAPI.DTOs;
using WeatherAPI.Mappers;

namespace WeatherAPI.Services;

public class CustomerService : ICustomerService
{
    private readonly ICustomerDao _dao;
    private readonly AppDbContext _context;

    public CustomerService(ICustomerDao dao, AppDbContext context)
    {
        _dao = dao;
        _context = context;
    }

    public async Task<IEnumerable<CustomerDto>> GetAllAsync()
    {
        var customers = await _dao.GetAllAsync();
        return customers.Select(CustomerMapper.ToDto);
    }

    public async Task<CustomerDto?> GetByIdAsync(int id)
    {
        var customer = await _dao.GetByIdAsync(id);
        return customer is null ? null : CustomerMapper.ToDto(customer);
    }

    public async Task<CustomerDetailDto?> GetDetailAsync(int id)
    {
        var customer = await _dao.GetDetailAsync(id);
        return customer is null ? null : CustomerMapper.ToDetailDto(customer);
    }

    public async Task<IEnumerable<object>> GetOrdersAsync(int customerId)
    {
        var orders = await _dao.GetOrdersAsync(customerId);
        return orders.Select(o => (object)new
        {
            o.Id,
            o.OrderDate,
            o.Status,
            Items = o.OrderItems.Select(oi => new
            {
                oi.ProductId,
                ProductName = oi.Product.Name,
                oi.Quantity,
                oi.UnitPrice
            }).ToList(),
            Total = o.OrderItems.Sum(oi => oi.UnitPrice * oi.Quantity)
        });
    }

    public async Task<int> GetCountAsync()
        => await _dao.CountAsync();

    public async Task<(CustomerDto? Dto, string? Error)> CreateAsync(CreateCustomerDto dto)
    {
        // FIX C1: Check email uniqueness before saving
        if (await _context.Customers.AnyAsync(c => c.Email == dto.Email))
            return (null, "Email is already registered.");

        var customer = CustomerMapper.ToEntity(dto);
        await _dao.AddAsync(customer);
        await _dao.SaveAsync();
        return (CustomerMapper.ToDto(customer), null);
    }

    // Keep old signature for interface compatibility — delegates to new one
    async Task<CustomerDto> ICustomerService.CreateAsync(CreateCustomerDto dto)
    {
        var (result, error) = await CreateAsync(dto);
        if (error is not null) throw new InvalidOperationException(error);
        return result!;
    }

    public async Task<bool> UpdateAsync(int id, UpdateCustomerDto dto)
    {
        var customer = await _dao.GetByIdAsync(id);
        if (customer is null) return false;

        // FIX C2: Check email uniqueness on update (exclude self)
        if (!string.Equals(customer.Email, dto.Email, StringComparison.OrdinalIgnoreCase)
            && await _context.Customers.AnyAsync(c => c.Email == dto.Email))
            throw new InvalidOperationException("Email is already in use by another customer.");

        CustomerMapper.ApplyUpdate(dto, customer);
        await _dao.SaveAsync();
        return true;
    }

    public async Task<bool> DeleteAsync(int id)
        => await _dao.DeleteAsync(id);
}
