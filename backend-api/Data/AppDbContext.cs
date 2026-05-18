using Microsoft.EntityFrameworkCore;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<Category> Categories { get; set; }
    public DbSet<Supplier> Suppliers { get; set; }
    public DbSet<Product> Products { get; set; }
    public DbSet<Customer> Customers { get; set; }
    public DbSet<Order> Orders { get; set; }
    public DbSet<OrderItem> OrderItems { get; set; }
    public DbSet<Staff> Staff { get; set; }
    public DbSet<Vehicle> Vehicles { get; set; }
    public DbSet<VehicleMake> VehicleMakes { get; set; }
    public DbSet<Appointment> Appointments { get; set; }
    public DbSet<PurchaseInvoice> PurchaseInvoices { get; set; }
    public DbSet<PurchaseInvoiceItem> PurchaseInvoiceItems { get; set; }
    public DbSet<Review> Reviews { get; set; }
    public DbSet<PartRequest> PartRequests { get; set; }
    public DbSet<SaleInvoice> SaleInvoices { get; set; }
    public DbSet<LoyaltyAccount> LoyaltyAccounts { get; set; }
    public DbSet<OtpRecord> OtpRecords { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        // Composite Key: OrderItem
        modelBuilder.Entity<OrderItem>()
            .HasKey(oi => new { oi.OrderId, oi.ProductId });

        // Category - Product (1-M)
        modelBuilder.Entity<Category>()
            .HasMany(c => c.Products)
            .WithOne(p => p.Category)
            .HasForeignKey(p => p.CategoryId)
            .OnDelete(DeleteBehavior.Restrict);

        // Supplier - Product (1-M)
        modelBuilder.Entity<Supplier>()
            .HasMany(s => s.Products)
            .WithOne(p => p.Supplier)
            .HasForeignKey(p => p.SupplierId)
            .OnDelete(DeleteBehavior.Restrict);

        // Customer - Order (1-M)
        modelBuilder.Entity<Customer>()
            .HasMany(c => c.Orders)
            .WithOne(o => o.Customer)
            .HasForeignKey(o => o.CustomerId)
            .OnDelete(DeleteBehavior.Cascade);

        // Customer - Vehicle (1-M)
        modelBuilder.Entity<Customer>()
            .HasMany(c => c.Vehicles)
            .WithOne(v => v.Customer)
            .HasForeignKey(v => v.CustomerId)
            .OnDelete(DeleteBehavior.Cascade);

        // Customer - Appointment (1-M)
        modelBuilder.Entity<Customer>()
            .HasMany(c => c.Appointments)
            .WithOne(a => a.Customer)
            .HasForeignKey(a => a.CustomerId)
            .OnDelete(DeleteBehavior.Cascade);

        // Customer - Review (1-M)
        modelBuilder.Entity<Customer>()
            .HasMany(c => c.Reviews)
            .WithOne(r => r.Customer)
            .HasForeignKey(r => r.CustomerId)
            .OnDelete(DeleteBehavior.Cascade);

        // Customer - PartRequest (1-M)
        modelBuilder.Entity<Customer>()
            .HasMany(c => c.PartRequests)
            .WithOne(pr => pr.Customer)
            .HasForeignKey(pr => pr.CustomerId)
            .OnDelete(DeleteBehavior.Cascade);

        // Order - OrderItem (1-M)
        modelBuilder.Entity<Order>()
            .HasMany(o => o.OrderItems)
            .WithOne(oi => oi.Order)
            .HasForeignKey(oi => oi.OrderId)
            .OnDelete(DeleteBehavior.Cascade);

        // Product - OrderItem (1-M)
        modelBuilder.Entity<Product>()
            .HasMany(p => p.OrderItems)
            .WithOne(oi => oi.Product)
            .HasForeignKey(oi => oi.ProductId)
            .OnDelete(DeleteBehavior.Restrict);

        // PurchaseInvoice - Supplier (M-1)
        modelBuilder.Entity<PurchaseInvoice>()
            .HasOne(pi => pi.Supplier)
            .WithMany()
            .HasForeignKey(pi => pi.SupplierId)
            .OnDelete(DeleteBehavior.Restrict);

        // PurchaseInvoice - Items (1-M)
        modelBuilder.Entity<PurchaseInvoice>()
            .HasMany(pi => pi.Items)
            .WithOne(pii => pii.PurchaseInvoice)
            .HasForeignKey(pii => pii.PurchaseInvoiceId)
            .OnDelete(DeleteBehavior.Cascade);

        // PurchaseInvoiceItem - Product (M-1)
        modelBuilder.Entity<PurchaseInvoiceItem>()
            .HasOne(pii => pii.Product)
            .WithMany()
            .HasForeignKey(pii => pii.ProductId)
            .OnDelete(DeleteBehavior.Restrict);

        // Unique constraint on Vehicle number
        modelBuilder.Entity<Vehicle>()
            .HasIndex(v => v.VehicleNumber)
            .IsUnique();

        // Unique constraint on Staff email
        modelBuilder.Entity<Staff>()
            .HasIndex(s => s.Email)
            .IsUnique();

        // Unique constraint on Customer email
        modelBuilder.Entity<Customer>()
            .HasIndex(c => c.Email)
            .IsUnique();

        // SaleInvoice - Customer (M-1)
        modelBuilder.Entity<SaleInvoice>()
            .HasOne(si => si.Customer)
            .WithMany()
            .HasForeignKey(si => si.CustomerId)
            .OnDelete(DeleteBehavior.Restrict);

        // SaleInvoice - Order (1-1)
        modelBuilder.Entity<SaleInvoice>()
            .HasOne(si => si.Order)
            .WithMany()
            .HasForeignKey(si => si.OrderId)
            .OnDelete(DeleteBehavior.Restrict);

        // LoyaltyAccount - Customer (1-1)
        modelBuilder.Entity<LoyaltyAccount>()
            .HasOne(la => la.Customer)
            .WithMany()
            .HasForeignKey(la => la.CustomerId)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<LoyaltyAccount>()
            .HasIndex(la => la.CustomerId)
            .IsUnique();
    }
}
