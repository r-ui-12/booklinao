using System.Globalization;
using System.Text.RegularExpressions;

namespace BookLinao.Reminders;

public class ReminderService
{
    private const int DueSoonDays = 1;        // remind this many days before the due date
    private const int OverdueRepeatDays = 1;  // repeat overdue texts every N days
    private const int HoldDays = 1;           // keep in sync with HOLD_DAYS in src/lib/reservations.js
    private const string LibraryName = "Bolinao Municipal Library";

    private static readonly Regex MobilePattern = new(@"^09\d{9}$");

    private readonly SupabaseClient _db;
    private readonly ISmsSender _sender;

    private sealed record Candidate(
        string Type, string PatronId, string BookId, string? LoanId, string? ReservationId, DateOnly KeyDate);

    public ReminderService(SupabaseClient db, ISmsSender sender)
    {
        _db = db;
        _sender = sender;
    }

    public async Task<int> RunAsync(bool dryRun)
    {
        var today = ManilaToday();
        Console.WriteLine($"BookLinao reminders for {Iso(today)} (Manila time){(dryRun ? " [DRY RUN]" : "")}");

        var loans = await _db.GetAsync<Loan>(
            $"loans?return_date=is.null&due_date=lte.{Iso(today.AddDays(DueSoonDays))}&select=loan_id,book_id,patron_id,due_date");
        var holds = await _db.GetAsync<Reservation>(
            "reservations?status=eq.Ready&select=reservation_id,book_id,patron_id,notified_date");
        var log = await _db.GetAsync<SmsLogEntry>(
            "sms_log?type=in.(DueSoon,Overdue,ReservationReady)&status=neq.Failed&select=loan_id,reservation_id,type,sent_date");

        var candidates = new List<Candidate>();

        foreach (var l in loans)
        {
            var due = DateOnly.ParseExact(l.DueDate, "yyyy-MM-dd", CultureInfo.InvariantCulture);

            if (due < today)
            {
                var lastSent = log
                    .Where(e => e.LoanId == l.LoanId && e.Type == "Overdue")
                    .Select(e => ManilaDate(e.SentDate))
                    .DefaultIfEmpty()
                    .Max();

                var recentlyTexted = lastSent != default && today.DayNumber - lastSent.DayNumber < OverdueRepeatDays;
                if (!recentlyTexted)
                    candidates.Add(new Candidate("Overdue", l.PatronId, l.BookId, l.LoanId, null, due));
            }
            else if (!log.Any(e => e.LoanId == l.LoanId && e.Type == "DueSoon"))
            {
                candidates.Add(new Candidate("DueSoon", l.PatronId, l.BookId, l.LoanId, null, due));
            }
        }

        foreach (var h in holds)
        {
            if (log.Any(e => e.ReservationId == h.ReservationId && e.Type == "ReservationReady")) continue;

            var holdUntil = h.NotifiedDate is null
                ? today.AddDays(HoldDays)
                : ManilaDate(h.NotifiedDate).AddDays(HoldDays);
            candidates.Add(new Candidate("ReservationReady", h.PatronId, h.BookId, null, h.ReservationId, holdUntil));
        }

        Console.WriteLine($"Found {loans.Count} loan(s) due soon or overdue, {holds.Count} held reservation(s), " +
                          $"{candidates.Count} message(s) to send.");
        if (candidates.Count == 0) return 0;

        var patrons = (await FetchByIds<Patron>("patrons", "patron_id",
                candidates.Select(c => c.PatronId).Distinct().ToList(),
                "patron_id,full_name,contact_number,email,status"))
            .ToDictionary(p => p.PatronId);

        var books = (await FetchByIds<Book>("books", "book_id",
                candidates.Select(c => c.BookId).Distinct().ToList(),
                "book_id,title"))
            .ToDictionary(b => b.BookId);

        var processed = 0;
        foreach (var c in candidates)
        {
            if (!patrons.TryGetValue(c.PatronId, out var patron)) continue;

            if (!string.Equals(patron.Status, "Active", StringComparison.OrdinalIgnoreCase))
            {
                Console.WriteLine($"  skipped {patron.FullName}: card is not active");
                continue;
            }

            var emailAddr = (patron.Email ?? "").Trim();
            var phone = NormalizeMobile(patron.ContactNumber);
            // "mobile" now means "where this reminder goes": email when the sender supports it, otherwise the phone.
            var mobile = emailAddr.Contains('@') && _sender.CanSendTo(emailAddr) ? emailAddr : phone;

            if (!_sender.CanSendTo(mobile) || (!mobile.Contains('@') && !MobilePattern.IsMatch(mobile)))
            {
                  Console.WriteLine($"  skipped {patron.FullName}: no usable contact for this sender");
                  continue;
            }

            var title = books.TryGetValue(c.BookId, out var book) ? book.Title : "your book";
            var message = BuildMessage(c, patron.FullName, title);

            if (dryRun)
            {
                Console.WriteLine($"  [dry run] {c.Type} -> {mobile}: {message}");
                processed++;
                continue;
            }

            var result = await _sender.SendAsync(mobile, message);

            await _db.InsertAsync("sms_log", new Dictionary<string, object?>
            {
                ["patron_id"] = c.PatronId,
                ["loan_id"] = c.LoanId,
                ["reservation_id"] = c.ReservationId,
                ["type"] = c.Type,
                ["sent_date"] = DateTime.UtcNow.ToString("s", CultureInfo.InvariantCulture),
                ["status"] = result.Status,
                ["message"] = message,
                ["recipient"] = mobile,
            });

            if (result.Success) processed++;
        }

        return processed;
    }

    private static string BuildMessage(Candidate c, string fullName, string title)
    {
        var first = fullName.Split(' ', StringSplitOptions.RemoveEmptyEntries).FirstOrDefault() ?? "there";
        var shortTitle = title.Length > 45 ? title[..42] + "..." : title;
        var date = c.KeyDate.ToString("MMM d", CultureInfo.InvariantCulture);

        return c.Type switch
        {
            "DueSoon" =>
                $"BookLinao: Hi {first}, \"{shortTitle}\" is due on {date}. Please return it to {LibraryName}.",
            "Overdue" =>
                $"BookLinao: Hi {first}, \"{shortTitle}\" was due on {date} and is now overdue. Please return it to {LibraryName} soon.",
            _ =>
                $"BookLinao: Hi {first}, your reserved book \"{shortTitle}\" is ready for pickup at {LibraryName} until {date}. Please bring a valid ID.",
        };
    }

    private async Task<List<T>> FetchByIds<T>(string table, string idColumn, List<string> ids, string select)
    {
        var all = new List<T>();
        foreach (var chunk in ids.Chunk(40))
            all.AddRange(await _db.GetAsync<T>($"{table}?{idColumn}=in.({string.Join(",", chunk)})&select={select}"));
        return all;
    }

    private static string NormalizeMobile(string? raw)
    {
        var s = (raw ?? "").Replace(" ", "").Replace("-", "");
        return s.StartsWith("+63") ? "0" + s[3..] : s;
    }

    // The Philippines has no daylight saving time, so a fixed +8 hours is always correct.
    private static DateOnly ManilaToday() => DateOnly.FromDateTime(DateTime.UtcNow.AddHours(8));

    // The database stores timestamps as UTC without a time zone label.
    private static DateOnly ManilaDate(string stamp)
    {
        var utc = DateTime.Parse(stamp, CultureInfo.InvariantCulture,
            DateTimeStyles.AssumeUniversal | DateTimeStyles.AdjustToUniversal);
        return DateOnly.FromDateTime(utc.AddHours(8));
    }

    private static string Iso(DateOnly d) => d.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture);
}