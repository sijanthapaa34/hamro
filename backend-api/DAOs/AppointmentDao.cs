using Microsoft.EntityFrameworkCore;

namespace WeatherAPI.DAOs;

public class AppointmentDao : IAppointmentDao
{
    private readonly AppDbContext _context;

    // Statuses that count as "active" for conflict purposes
    private static readonly string[] ActiveStatuses = ["Pending", "Confirmed", "InProgress"];

    public AppointmentDao(AppDbContext context)
    {
        _context = context;
    }

    public async Task<IEnumerable<Appointment>> GetAllAsync()
        => await _context.Appointments
            .Include(a => a.Customer)
            .Include(a => a.Vehicle)
            .OrderByDescending(a => a.AppointmentDate)
            .ToListAsync();

    public async Task<Appointment?> GetByIdAsync(int id)
        => await _context.Appointments
            .Include(a => a.Customer)
            .Include(a => a.Vehicle)
            .FirstOrDefaultAsync(a => a.Id == id);

    public async Task<IEnumerable<Appointment>> GetByCustomerAsync(int customerId)
        => await _context.Appointments
            .Where(a => a.CustomerId == customerId)
            .Include(a => a.Customer)
            .Include(a => a.Vehicle)
            .OrderByDescending(a => a.AppointmentDate)
            .ToListAsync();

    public async Task<int> CountTodayAsync(DateTime today)
        => await _context.Appointments
            .CountAsync(a => a.AppointmentDate.Date == today);

    public async Task AddAsync(Appointment appointment)
        => await _context.Appointments.AddAsync(appointment);

    public async Task SaveAsync()
        => await _context.SaveChangesAsync();

    public async Task<bool> DeleteAsync(int id)
    {
        var appointment = await _context.Appointments.FindAsync(id);
        if (appointment is null) return false;
        _context.Appointments.Remove(appointment);
        await _context.SaveChangesAsync();
        return true;
    }

    public async Task<bool> IsTechnicianBusyAsync(string technicianId, DateTime date, string time, int? excludeId = null)
        => await _context.Appointments
            .AnyAsync(a =>
                a.AssignedTechnicianId == technicianId &&
                a.AppointmentDate.Date == date.Date &&
                a.AppointmentTime == time &&
                ActiveStatuses.Contains(a.Status) &&
                (excludeId == null || a.Id != excludeId));

    public async Task<bool> IsBayOccupiedAsync(string serviceBay, DateTime date, string time, int? excludeId = null)
        => await _context.Appointments
            .AnyAsync(a =>
                a.ServiceBay == serviceBay &&
                a.AppointmentDate.Date == date.Date &&
                a.AppointmentTime == time &&
                ActiveStatuses.Contains(a.Status) &&
                (excludeId == null || a.Id != excludeId));

    public async Task<bool> IsCustomerAlreadyBookedAsync(int customerId, DateTime date, string time, int? excludeId = null)
        => await _context.Appointments
            .AnyAsync(a =>
                a.CustomerId == customerId &&
                a.AppointmentDate.Date == date.Date &&
                a.AppointmentTime == time &&
                ActiveStatuses.Contains(a.Status) &&
                (excludeId == null || a.Id != excludeId));

    public async Task<IEnumerable<string>> GetBusyTechnicianIdsAsync(DateTime date, string time)
        => await _context.Appointments
            .Where(a =>
                a.AppointmentDate.Date == date.Date &&
                a.AppointmentTime == time &&
                a.AssignedTechnicianId != null &&
                ActiveStatuses.Contains(a.Status))
            .Select(a => a.AssignedTechnicianId!)
            .Distinct()
            .ToListAsync();

    public async Task<int> CountTechnicianAppointmentsOnDateAsync(string technicianId, DateTime date)
        => await _context.Appointments
            .CountAsync(a =>
                a.AssignedTechnicianId == technicianId &&
                a.AppointmentDate.Date == date.Date &&
                ActiveStatuses.Contains(a.Status));
}
