using BookLinao.Reminders;

var dryRun = args.Contains("--dry-run");

try
{
    var (url, serviceKey) = Config.Load();
    var db = new SupabaseClient(url, serviceKey);
    ISmsSender sender = (ISmsSender?)EmailSender.FromEnvironment() ?? new SimulatedSmsSender();
    Console.WriteLine(sender is EmailSender ? "Mode: real emails" : "Mode: simulated (no email settings found)");

    var service = new ReminderService(db, sender);
    var count = await service.RunAsync(dryRun);

    Console.WriteLine(dryRun
        ? $"Dry run finished: {count} reminder(s) would be sent. Nothing was saved."
        : $"Done: {count} reminder(s) processed and logged.");
    return 0;
}
catch (Exception ex)
{
    Console.Error.WriteLine($"Reminder run failed: {ex.Message}");
    return 1;
}