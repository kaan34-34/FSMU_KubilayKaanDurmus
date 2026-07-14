var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();

app.MapPost("/api/notify", (NotifyRequest request) =>
{
    Console.WriteLine($"[Bildirim] {request.OrderNumber} numaralı sipariş için {request.CustomerName} adlı müşteriye bildirim gönderildi. Toplam: {request.TotalPrice} TL");
    return Results.Ok(new { sent = true });
});

app.Run();

record NotifyRequest(string OrderNumber, string CustomerName, decimal TotalPrice);
