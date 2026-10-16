using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;

namespace BookLinao.Reminders;

// A tiny client for Supabase's REST API. No extra packages needed.
public class SupabaseClient
{
    private readonly HttpClient _http;
    private static readonly JsonSerializerOptions JsonOptions = new() { PropertyNameCaseInsensitive = true };

    public SupabaseClient(string url, string serviceKey)
    {
        _http = new HttpClient { BaseAddress = new Uri(url.TrimEnd('/') + "/rest/v1/") };
        _http.DefaultRequestHeaders.Add("apikey", serviceKey);
        _http.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", serviceKey);
    }

    public async Task<List<T>> GetAsync<T>(string pathAndQuery)
    {
        using var res = await _http.GetAsync(pathAndQuery);
        var body = await res.Content.ReadAsStringAsync();
        if (!res.IsSuccessStatusCode)
            throw new InvalidOperationException($"Reading '{pathAndQuery}' failed ({(int)res.StatusCode}): {body}");

        return JsonSerializer.Deserialize<List<T>>(body, JsonOptions) ?? new List<T>();
    }

    public async Task InsertAsync(string table, object row)
    {
        using var req = new HttpRequestMessage(HttpMethod.Post, table)
        {
            Content = new StringContent(JsonSerializer.Serialize(row), Encoding.UTF8, "application/json")
        };
        req.Headers.Add("Prefer", "return=minimal");

        using var res = await _http.SendAsync(req);
        if (!res.IsSuccessStatusCode)
        {
            var body = await res.Content.ReadAsStringAsync();
            throw new InvalidOperationException($"Saving to '{table}' failed ({(int)res.StatusCode}): {body}");
        }
    }
}