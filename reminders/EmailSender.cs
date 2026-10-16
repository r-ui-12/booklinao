using System.Net;
using System.Net.Mail;

namespace BookLinao.Reminders;

public class EmailSender : ISmsSender
{
    private readonly string _host, _user, _password, _fromName, _fromEmail;
    private readonly int _port;

    private EmailSender(string host, int port, string user, string password, string fromName, string fromEmail)
    {
        _host = host; _port = port; _user = user; _password = password;
        _fromName = fromName; _fromEmail = fromEmail;
    }

    public static EmailSender? FromEnvironment()
    {
        var user = Config.Get("SMTP_USER");
        var pass = Config.Get("SMTP_PASSWORD");
        if (user is null || pass is null) return null;

        var host = Config.Get("SMTP_HOST") ?? "smtp.gmail.com";
        var port = int.TryParse(Config.Get("SMTP_PORT"), out var p) ? p : 587;
        var name = Config.Get("SMTP_FROM_NAME") ?? "BookLinao Library";
        var fromEmail = Config.Get("SMTP_FROM_EMAIL") ?? user;
        return new EmailSender(host, port, user, pass.Replace(" ", ""), name, fromEmail);
    }

    public bool CanSendTo(string to) => to.Contains('@');

    public async Task<SmsResult> SendAsync(string to, string message)
    {
        try
        {
            using var client = new SmtpClient(_host, _port)
            {
                EnableSsl = true,
                Credentials = new NetworkCredential(_user, _password),
            };
            using var mail = new MailMessage
            {
                From = new MailAddress(_fromEmail, _fromName),
                Subject = "BookLinao: library reminder",
                Body = message + "\n\n- Bolinao Municipal Library",
            };
            mail.To.Add(to);

            await client.SendMailAsync(mail);
            Console.WriteLine($"  [EMAIL SENT] to {to}");
            return new SmsResult(true, "Sent");
        }
        catch (Exception ex)
        {
            Console.WriteLine($"  [EMAIL FAILED] to {to}: {ex.Message}");
            return new SmsResult(false, "Failed");
        }
    }
}