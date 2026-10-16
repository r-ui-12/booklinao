namespace BookLinao.Reminders;

// Reads the Supabase settings from environment variables, or from the website's .env.local file,
// so the secret key lives in only one place on your computer.
public static class Config
{
    public static string? Get(string name)
    {
        var fromEnv = Environment.GetEnvironmentVariable(name);
        if (!string.IsNullOrWhiteSpace(fromEnv)) return fromEnv.Trim();
        return ReadEnvFile().TryGetValue(name, out var v) && !string.IsNullOrWhiteSpace(v) ? v : null;
    }
    public static (string Url, string ServiceKey) Load()
    {
        var fileVars = ReadEnvFile();

        string? Pick(params string[] names)
        {
            foreach (var name in names)
            {
                var fromEnv = Environment.GetEnvironmentVariable(name);
                if (!string.IsNullOrWhiteSpace(fromEnv)) return fromEnv.Trim();
                if (fileVars.TryGetValue(name, out var fromFile) && !string.IsNullOrWhiteSpace(fromFile))
                    return fromFile;
            }
            return null;
        }

        var url = Pick("SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_URL");
        var key = Pick("SUPABASE_SERVICE_ROLE_KEY");

        if (url is null || key is null)
        {
            throw new InvalidOperationException(
                "Missing Supabase settings. Run from the booklinao folder so .env.local can be found, " +
                "or set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.");
        }
        return (url, key);
    }

    private static Dictionary<string, string> ReadEnvFile()
    {
        var vars = new Dictionary<string, string>();
        var dir = new DirectoryInfo(Directory.GetCurrentDirectory());

        for (var i = 0; i < 4 && dir is not null; i++, dir = dir.Parent)
        {
            var path = Path.Combine(dir.FullName, ".env.local");
            if (!File.Exists(path)) continue;

            foreach (var raw in File.ReadAllLines(path))
            {
                var line = raw.Trim();
                if (line.Length == 0 || line.StartsWith('#')) continue;
                var eq = line.IndexOf('=');
                if (eq <= 0) continue;
                vars[line[..eq].Trim()] = line[(eq + 1)..].Trim().Trim('"', '\'');
            }
            break;
        }
        return vars;
    }
}