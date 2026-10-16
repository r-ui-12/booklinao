namespace BookLinao.Reminders;

public record SmsResult(bool Success, string Status);

// The reminder rules only know this interface. Email, SMS, or a simulator can plug in.
public interface ISmsSender
{
    bool CanSendTo(string to);
    Task<SmsResult> SendAsync(string to, string message);
}

public class SimulatedSmsSender : ISmsSender
{
    public bool CanSendTo(string to) => true;

    public Task<SmsResult> SendAsync(string to, string message)
    {
        Console.WriteLine($"  [SIMULATED] to {to}: {message}");
        return Task.FromResult(new SmsResult(true, "Simulated"));
    }
}