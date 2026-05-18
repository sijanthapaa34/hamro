namespace WeatherAPI.DAOs;

/// <summary>Data-access contract for Appointment persistence.</summary>
public interface IAppointmentDao
{
    Task<IEnumerable<Appointment>> GetAllAsync();
    Task<Appointment?> GetByIdAsync(int id);
    Task<IEnumerable<Appointment>> GetByCustomerAsync(int customerId);
    Task<int> CountTodayAsync(DateTime today);
    Task AddAsync(Appointment appointment);
    Task SaveAsync();
    Task<bool> DeleteAsync(int id);

    /// <summary>
    /// Checks whether a technician already has an active appointment at the given date+time.
    /// Pass excludeId to ignore a specific appointment (used during updates).
    /// </summary>
    Task<bool> IsTechnicianBusyAsync(string technicianId, DateTime date, string time, int? excludeId = null);

    /// <summary>
    /// Checks whether a service bay is already occupied at the given date+time.
    /// Pass excludeId to ignore a specific appointment (used during updates).
    /// </summary>
    Task<bool> IsBayOccupiedAsync(string serviceBay, DateTime date, string time, int? excludeId = null);

    /// <summary>
    /// Checks whether a customer already has an active appointment at the given date+time.
    /// Prevents the same customer from double-booking the same slot.
    /// </summary>
    Task<bool> IsCustomerAlreadyBookedAsync(int customerId, DateTime date, string time, int? excludeId = null);

    /// <summary>
    /// Returns the set of technician IDs that are already booked at the given date+time.
    /// Used to determine which technicians are available.
    /// </summary>
    Task<IEnumerable<string>> GetBusyTechnicianIdsAsync(DateTime date, string time);

    /// <summary>
    /// Returns the number of active appointments assigned to a technician on a given date.
    /// Used for load-balancing when auto-assigning.
    /// </summary>
    Task<int> CountTechnicianAppointmentsOnDateAsync(string technicianId, DateTime date);
}
