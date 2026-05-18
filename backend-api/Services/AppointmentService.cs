using Microsoft.EntityFrameworkCore;
using WeatherAPI.DAOs;
using WeatherAPI.DTOs;
using WeatherAPI.Mappers;

namespace WeatherAPI.Services;

public class AppointmentService : IAppointmentService
{
    private readonly IAppointmentDao _dao;
    private readonly AppDbContext _context;

    public AppointmentService(IAppointmentDao dao, AppDbContext context)
    {
        _dao = dao;
        _context = context;
    }

    public async Task<IEnumerable<AppointmentDto>> GetAllAsync()
    {
        var appointments = await _dao.GetAllAsync();
        return appointments.Select(AppointmentMapper.ToDto);
    }

    public async Task<AppointmentDto?> GetByIdAsync(int id)
    {
        var appointment = await _dao.GetByIdAsync(id);
        return appointment is null ? null : AppointmentMapper.ToDto(appointment);
    }

    public async Task<IEnumerable<AppointmentDto>> GetByCustomerAsync(int customerId)
    {
        var appointments = await _dao.GetByCustomerAsync(customerId);
        return appointments.Select(AppointmentMapper.ToDto);
    }

    public async Task<IEnumerable<AvailableTechnicianDto>> GetAvailableTechniciansAsync(DateTime date, string? time)
    {
        // All active staff members
        var allTechnicians = await _context.Staff
            .Where(s => s.IsActive)
            .OrderBy(s => s.FullName)
            .ToListAsync();

        // If no time given, return everyone with their daily load
        if (string.IsNullOrWhiteSpace(time))
        {
            var result = new List<AvailableTechnicianDto>();
            foreach (var t in allTechnicians)
            {
                result.Add(new AvailableTechnicianDto
                {
                    Id = t.Id,
                    FullName = t.FullName,
                    Role = t.Role,
                    Phone = t.Phone,
                    AppointmentsOnDate = await _dao.CountTechnicianAppointmentsOnDateAsync(t.Id.ToString(), date)
                });
            }
            return result;
        }

        // Get IDs of technicians already booked at this exact slot
        var busyIds = (await _dao.GetBusyTechnicianIdsAsync(date, time)).ToHashSet();

        var available = new List<AvailableTechnicianDto>();
        foreach (var t in allTechnicians)
        {
            if (busyIds.Contains(t.Id.ToString())) continue;

            available.Add(new AvailableTechnicianDto
            {
                Id = t.Id,
                FullName = t.FullName,
                Role = t.Role,
                Phone = t.Phone,
                AppointmentsOnDate = await _dao.CountTechnicianAppointmentsOnDateAsync(t.Id.ToString(), date)
            });
        }

        // Sort by workload ascending so the least-busy appears first
        return available.OrderBy(t => t.AppointmentsOnDate).ThenBy(t => t.FullName);
    }

    public async Task<(int Id, int QueueNumber, string? ConflictReason)> CreateAsync(CreateAppointmentDto dto)
    {
        // Auto-assign a technician if the customer didn't pick one
        if (string.IsNullOrWhiteSpace(dto.AssignedTechnicianId) && !string.IsNullOrWhiteSpace(dto.AppointmentTime))
        {
            var available = (await GetAvailableTechniciansAsync(dto.AppointmentDate, dto.AppointmentTime)).ToList();
            if (available.Count == 0)
                return (-1, -1, $"No technicians are available at {dto.AppointmentDate:yyyy-MM-dd} {dto.AppointmentTime}. Please choose a different time slot.");

            // Pick the least-busy one (already sorted)
            var picked = available.First();
            dto.AssignedTechnicianId = picked.Id.ToString();
            dto.AssignedTechnicianName = picked.FullName;
        }

        // Only check conflicts when a time slot is specified
        if (!string.IsNullOrWhiteSpace(dto.AppointmentTime))
        {
            var conflict = await CheckConflictsAsync(
                dto.AppointmentDate,
                dto.AppointmentTime,
                dto.CustomerId,
                dto.AssignedTechnicianId,
                dto.ServiceBay,
                excludeId: null);

            if (conflict is not null)
                return (-1, -1, conflict);
        }

        var today = DateTime.UtcNow.Date;
        var todayCount = await _dao.CountTodayAsync(today);

        var appointment = AppointmentMapper.ToEntity(dto, todayCount + 1);

        await _dao.AddAsync(appointment);
        await _dao.SaveAsync();

        return (appointment.Id, appointment.QueueNumber ?? 0, null);
    }

    public async Task<(bool Success, string? ConflictReason)> UpdateAsync(int id, UpdateAppointmentDto dto)
    {
        var appointment = await _dao.GetByIdAsync(id);
        if (appointment is null) return (false, null);

        // Only check conflicts when a time slot is specified
        if (!string.IsNullOrWhiteSpace(dto.AppointmentTime))
        {
            var conflict = await CheckConflictsAsync(
                dto.AppointmentDate,
                dto.AppointmentTime,
                appointment.CustomerId,
                dto.AssignedTechnicianId,
                dto.ServiceBay,
                excludeId: id);

            if (conflict is not null)
                return (false, conflict);
        }

        AppointmentMapper.ApplyUpdate(dto, appointment);
        await _dao.SaveAsync();
        return (true, null);
    }

    public async Task<bool> DeleteAsync(int id)
        => await _dao.DeleteAsync(id);

    // ── helpers ──────────────────────────────────────────────────────────────

    /// <summary>
    /// Returns a human-readable conflict reason, or null if the slot is free.
    /// Checks: technician double-booking, bay double-booking, customer double-booking.
    /// </summary>
    private async Task<string?> CheckConflictsAsync(
        DateTime date,
        string time,
        int customerId,
        string? technicianId,
        string? serviceBay,
        int? excludeId)
    {
        // 1. Same technician already booked at this slot
        if (!string.IsNullOrWhiteSpace(technicianId))
        {
            var techBusy = await _dao.IsTechnicianBusyAsync(technicianId, date, time, excludeId);
            if (techBusy)
                return $"Technician '{technicianId}' already has an appointment at {date:yyyy-MM-dd} {time}.";
        }

        // 2. Same service bay already occupied at this slot
        if (!string.IsNullOrWhiteSpace(serviceBay))
        {
            var bayOccupied = await _dao.IsBayOccupiedAsync(serviceBay, date, time, excludeId);
            if (bayOccupied)
                return $"Service bay '{serviceBay}' is already occupied at {date:yyyy-MM-dd} {time}.";
        }

        // 3. Same customer already has a booking at this slot
        var customerBooked = await _dao.IsCustomerAlreadyBookedAsync(customerId, date, time, excludeId);
        if (customerBooked)
            return $"This customer already has an appointment at {date:yyyy-MM-dd} {time}.";

        return null;
    }
}
