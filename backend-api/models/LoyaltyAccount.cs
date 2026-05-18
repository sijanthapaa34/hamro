public class LoyaltyAccount
{
    public int Id { get; set; }

    public int CustomerId { get; set; }
    public Customer Customer { get; set; } = null!;

    public int TotalPoints { get; set; } = 0;
    public int RedeemedPoints { get; set; } = 0;
    public int AvailablePoints => TotalPoints - RedeemedPoints;

    public string Tier => TotalPoints >= 2000 ? "Gold" : TotalPoints >= 500 ? "Silver" : "Bronze";

    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}
