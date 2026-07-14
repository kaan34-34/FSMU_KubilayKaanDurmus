namespace OrderApi.Models;

// İstemciden (frontend) gelen sipariş oluşturma isteğini temsil eder.
public class OrderDto
{
    public string CustomerName { get; set; } = string.Empty;
    public string ProductName { get; set; } = string.Empty;
    public int Quantity { get; set; }
    public decimal UnitPrice { get; set; }
    public decimal DiscountRate { get; set; }
}
