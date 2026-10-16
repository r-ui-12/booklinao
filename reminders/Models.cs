using System.Text.Json.Serialization;

namespace BookLinao.Reminders;

public record Loan(
    [property: JsonPropertyName("loan_id")] string LoanId,
    [property: JsonPropertyName("book_id")] string BookId,
    [property: JsonPropertyName("patron_id")] string PatronId,
    [property: JsonPropertyName("due_date")] string DueDate);

public record Reservation(
    [property: JsonPropertyName("reservation_id")] string ReservationId,
    [property: JsonPropertyName("book_id")] string BookId,
    [property: JsonPropertyName("patron_id")] string PatronId,
    [property: JsonPropertyName("notified_date")] string? NotifiedDate);

public record Patron(
    [property: JsonPropertyName("patron_id")] string PatronId,
    [property: JsonPropertyName("full_name")] string FullName,
    [property: JsonPropertyName("contact_number")] string? ContactNumber,
    [property: JsonPropertyName("email")] string? Email,
    [property: JsonPropertyName("status")] string? Status);

public record Book(
    [property: JsonPropertyName("book_id")] string BookId,
    [property: JsonPropertyName("title")] string Title);

public record SmsLogEntry(
    [property: JsonPropertyName("loan_id")] string? LoanId,
    [property: JsonPropertyName("reservation_id")] string? ReservationId,
    [property: JsonPropertyName("type")] string Type,
    [property: JsonPropertyName("sent_date")] string SentDate);